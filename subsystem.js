/**Class to contain structured information about a subsystem*/
class Subsystem{
    /**
     * @param {string} name The name of the subsystem
     */
    constructor(name){
        this.name = name;
        this.constants = [];
        this.motors = [];
        this.controlMethods = []
    }

    /**
     * Add a motor to the subsystem 
     * @param {motor} motor The motor to add to the subsystem
     * @returns {Subsystem} This subsystem
     */
    addMotor(motor){
        this.motors.push(motor);
        return this;
    }

    /**
     * Add a control method to the subsystem 
     * @param {controlMethod} controlMethod The controlMethod to add to the subsystem
     * @returns {Subsystem} This subsystem
     */
    addControlMethod(controlMethod){
        this.controlMethods.push(controlMethod)
        return this;
    }

    /**
     * Add a constant to the subsystem 
     * @param {constant} constant The constant to add to the subsystem
     * @returns {Subsystem} This subsystem
     */
    addConstant(type, name, value){
        this.constants.push(new subsystemConstant(type, name, value));
        return this;
    }

    /**
     * Compiles a string of all BaseStatusSignal updates
     * @returns {string} The compiled string of all updates
     */
    getAllStatusUpdates(){
        let returnString = "";

        // Refresh all variables before polling their values later
        for(let i = 0; i < this.motors.length; i++){
            returnString += this.motors[i].getStatusRefreshes()+"\n\t\t";
        }

        // Poll all values
        for(let i = 0; i < this.motors.length; i++){
            for(let j = 0; j < this.motors[i].loggedVariables.length; j++){
                returnString += this.motors[i].loggedVariables[j].getStatusUpdate()+"\n\t\t"
            }
        }

        return returnString;
    }
}

// TODO custom control functionality maybe?

/**A simple class allowing for either Position based or Velocity based control*/
class controlMethod{
    static positionVoltage = "PositionVoltage";
    static velocityVoltage = "VelocityVoltage";

    /**
     * Creates an instance of a control method
     * @param {string} name name of the control method
     * @param {motor} motor motor that the method controls
     * @param {string} controlType either motor.positionControl or motor.velocityControl
     * @param {string} inputName the name of the input applied to the position control
     */
    constructor(name, motor, controlType, inputName){
        this.name = name;
        this.motor = motor;
        this.controlType = controlType;
        this.inputName = inputName;
    }

    /**
     * Creates a string containing a simple Position or Velocity control function for the subsystemIOReal file
     * @returns {string} the string containing the simple control function
     */
    getRealFunctionAsString(){
        return `public static void ${this.name}(${this.controlType == motor.positionVoltage?"Angle":"AngularVelocity"} ${this.inputName}){\n\t\t${this.motor.name}.setControl(new ${this.controlType}(${this.inputName}));\n\t}`
    }
    
    /**
     * Creates a string containing a simple Position or Velocity control function function for the subsystemIOSim file
     * @returns {string} the string containing the simple control function
     */
    getSimFunctionAsString(){
        return `public static void ${this.name}(${this.controlType == motor.positionVoltage?"Angle":"AngularVelocity"} ${this.inputName}){\n\t\t${this.motor.name}Controller.setSetpoint(${this.inputName}.in(${this.controlType == motor.positionVoltage?"Rotations":"RotationsPerSecond"}));\n\t}`
    }
}

/**Class to contain information about a given motor and assemble relevant strings for file creation*/
class motor{
    static x44;
    static x60;
    static positionControl = "Position";
    static velocityControl = "velocity";

    /**
     * Creates an instance of a motor
     * @param {} type Either motor.x44 or motor.x60 
     * @param {string} name the name of the motor
     * @param {Subsystem} subsystem the subsystem the motor is attached to
     * @param {string} prefferedControlType either motor.positionControl or motor.velocityControl
     */
    constructor(type, name, subsystem, prefferedControlType){
        this.type = type;
        this.name = name;

        // Split titles with uppercase naming and illegal spaces
        //(?=[A-Z]) is capitals, [\s] is any spaces

        let individualNamePieces = this.name.split(/(?=[A-Z])|[\s]+/);
        let newFormatName = ""
        for(let i = 0; i < individualNamePieces.length; i++){
            newFormatName += individualNamePieces[i];
            if(i != individualNamePieces.length-1) newFormatName += "_";
        }

        this.name = newFormatName;

        this.neutralMode = "";
        this.subsystem = subsystem
        
        this.configValues = [];
        this.loggedVariables = [];

        this.prefferedControlType = prefferedControlType;
    }

    /**
     * Set the motor's neutral mode
     * @param {string} value the neutral mode of the motor 
     */
    setNeutralMode(value){
        this.neutralMode = value;
    }

    /**
     * Adds a config value to the motor IE Feedback or Slot0 PID tuning
     * @param {motorConfig} configSuperType the overarching type of variable from motorConfig
     * @param {motorConfig} configSubType the specific variable from motorConfig
     * @param {motorConfig} configValue the value of the config variable
     */
    addConfigValue(configSuperType, configSubType, configValue){
        let alreadyHasSuperType = false;

        // ensure that any pre-existing super types are appended to while new super types are created and added for future use
        for(let value of this.configValues){
            if(value.superType == configSuperType){
                value.addSubValue(configSubType, configValue);
                alreadyHasSuperType = true;
                break;
            }
        }
        if(!alreadyHasSuperType) this.configValues.push(new motorConfigValue(configSuperType, [configSubType], [configValue]));
    }

    /**
     * Get the one line definition of the motor object
     * @returns {string} the one line definition of the motor object
     */
    getRealDefinitionAsString(){
        return `private final TalonFX ${this.name} =\n\t\tnew TalonFX(${this.subsystem.name}Constants.${this.name.toUpperCase()}_MOTOR_ID);`
    } 
    
    /**
     * Get the one line definition of the motor object
     * @returns {string} the one line definition of the motor object
     */
    getSimDefinitionAsString(){
        return `private static final DCMotor ${this.name} = DCMotor.getKrakenX${this.type==motor.x44?"44":"60"}${this.type==motor.x44?"(1)":"Foc(1)"};\n\tprivate DCMotorSim ${this.name}Sim;`
    }

    /**
     * Get the configuration of the motor
     * @returns {string} the configuration of the motor object
     */
    getConfigAsString(){
        let allMotorValues = "";
        for(let value of this.configValues){
            allMotorValues += `\n\t\t\t\t${value.getAsString()}`
        }
        allMotorValues += ";"
        return `var ${this.name}Config = \n\t\t\tnew TalonFXConfiguration()${allMotorValues}`
    }

    /**
     * Adds a logged variable to the motor
     * @param {motorLoggedVaraible} type the type of logged variable to be added
     * @returns {motor} this motor
     */
    addLoggedVariable(type){
        this.loggedVariables.push(new motorLoggedVaraible(this, type));
        return this;
    }

    /**
     * Get the definition of the baseStatusSignals object with the given logged variables as a string
     * @returns {string} the string containing the definition of the baseStatusSignals for this motor
     */
    getStatusSignalDefinition(){
        let variableNames = "";
        for(let i = 0; i < this.loggedVariables.length; i++){
            if(this.loggedVariables[i].valueType != motorLoggedVaraible.isConnected){
                variableNames += `${this.name}${this.loggedVariables[i].valueType}`
                if(i < this.loggedVariables.length-1) variableNames += ", ";
            }
        }
        return `BaseStatusSignal.setUpdateFrequencyForAll(\n\t\t\t${this.name}.getIsProLicensed().getValue() ? 200 : 50${variableNames!=""?", ":""}${variableNames });`
    }

    /**
     * Get the refreshing of the baseStatusSignals object with the given logged variables as a string
     * @returns {string} the string containing the refreshing of the baseStatusSignals for this motor
     */
    getStatusRefreshes(){
        let variableNames = "";
        for(let i = 0; i < this.loggedVariables.length; i++){
            if(this.loggedVariables[i].valueType != motorLoggedVaraible.isConnected){
                variableNames += `${this.name}${this.loggedVariables[i].valueType}`
                if(i < this.loggedVariables.length-1) variableNames += ", ";
            }
        }
        return `var ${this.name}Status = BaseStatusSignal.refreshAll(${variableNames});`;
    }
}

/**Class for logged variables on motors that stores information and generates relevant strings for file creation */
class motorLoggedVaraible{
    static position = "Position";
    static velocity = "Velocity";
    static positionClosedLoopError = "PositionClosedLoopError";
    static velocityClosedLoopError = "VelocityClosedLoopError";
    static supplyCurrent = "SupplyCurrent";
    static isConnected = "Connected";
    static temperature = "Temperature";

    /**
     * Creates an instance of a motor
     * @param {motor} motor the motor the logged variable is applied to
     * @param {motorLoggedVaraible} valueType the type of variable that is being recorded
     */
    constructor(motor, valueType){
        this.motor = motor;
        this.valueType = valueType;
    }

    /**
     * Get the status signal definition in string form
     * @returns {string} the status signal definition in string form
     */
    getStatusDefinition(){
        if(this.valueType==motorLoggedVaraible.isConnected) return "";
        return `\tprivate final StatusSignal<${this.getVariableType().charAt(0).toUpperCase()+this.getVariableType().slice(1)}> ${this.motor.name}${this.valueType} = ${this.motor.name}.${this.getRealGetterFunction(this.valueType)};`
    }
    
    /**
     * Get the status signal update in string form
     * @returns {string} the status signal update in string form
     */
    getStatusUpdate(){
        if(this.valueType == motorLoggedVaraible.isConnected) return `inputs.${this.motor.name}Connected = ${this.motor.name}Debounce.calculate(${this.motor.name}Status.isOK());`
        return `inputs.${this.motor.name}${this.valueType} = ${this.motor.name}${this.valueType}.getValue();`
    }

    /**
     * Get the getter function for subsystemIOSim in string form
     * @returns {string} the getter function for subsystemIOSim in string form
     */
    getSimGetterFunction(){
        switch(this.valueType){
            case motorLoggedVaraible.velocity: return `${this.motor.name}Sim.getAngularVelocity()`;
            case motorLoggedVaraible.position: return `${this.motor.name}Sim.getAngularPosition()`;
            case motorLoggedVaraible.positionClosedLoopError: return `${this.motor.name}Controller.getError()`;
            case motorLoggedVaraible.velocityClosedLoopError: return `${this.motor.name}Controller.getError()`;
            case motorLoggedVaraible.supplyCurrent: return "null";
            case motorLoggedVaraible.motorStallCurrent: return "null";
            case motorLoggedVaraible.isConnected: return "true";
            case motorLoggedVaraible.temperature: return "Kelvin.zero()";
        }
    }

    /**
     * Get the appropriate variable type in string form
     * @returns {string} the appropriate variable type in string form
     */
    getVariableType(){
        switch(this.valueType){
            case motorLoggedVaraible.velocity: return "AngularVelocity";
            case motorLoggedVaraible.position: return "Angle";
            case motorLoggedVaraible.positionClosedLoopError: return "double";
            case motorLoggedVaraible.velocityClosedLoopError: return "double";
            case motorLoggedVaraible.supplyCurrent: return "Current";
            case motorLoggedVaraible.motorStallCurrent: return "Current";
            case motorLoggedVaraible.isConnected: return "boolean";
            case motorLoggedVaraible.temperature: return "Temperature";
        }
    }

    /**
     * Get the getter function for subsystemIOReal in string form
     * @returns {string} the getter function for subsystemIOReal in string form
     */
    getRealGetterFunction(){
        switch(this.valueType){
            case motorLoggedVaraible.positionClosedLoopError: return `getClosedLoopError()`;
            case motorLoggedVaraible.velocityClosedLoopError: return `getClosedLoopError()`;
            case motorLoggedVaraible.temperature: return "getDeviceTemp()";
            default: return `get${this.valueType}()`;
        }
    }

    /**
     * Get the appropriate default variable in string form
     * @returns {string} the appropriate default variable in string form
     */
    getDefaultValue(){
        switch(this.valueType){
            case motorLoggedVaraible.velocity: return "RotationsPerSecond.zero()";
            case motorLoggedVaraible.position: return "Degrees.zero()";
            case motorLoggedVaraible.positionClosedLoopError: return "0";
            case motorLoggedVaraible.velocityClosedLoopError: return "0";
            case motorLoggedVaraible.supplyCurrent: return "Amps.zero()";
            case motorLoggedVaraible.motorStallCurrent: return "Amps.zero()";
            case motorLoggedVaraible.isConnected: return "true";
            case motorLoggedVaraible.temperature: return "Kelvin.zero()";
        }
    }
}

/**Class with variables for each different avalible type of motor config */
class motorConfig{
    static Feedback = "Feedback";
    static Slot0 = "Slot0";
    static FeedbackSensorSource = "FeedbackSensorSource";
    static SensorToMechanismRatio = "SensorToMechanismRatio"
    static MotorOutput = "MotorOutput"
    static Inverted = "Inverted"
    static Brake = 'Brake'
    static CurrentLimits = "CurrentLimits"
    static SupplyCurrentLimit = "SupplyCurrentLimit"
    static StatorCurrentLimit = "StatorCurrentLimit"
    static KP = "KP";
    static KS = "KS";
    static KV = "KV";
}

/**Class to contain information about a given motor configuration value */
class motorConfigValue{

    /**
     * Create a new motorConfigValue
     * @param {motorConfig} superType the overarching configuration
     * @param {motorConfig} subTypes the sub variables of the overarching configuration
     * @param {string} subValues the values of the sub types
     */
    constructor(superType, subTypes, subValues){
        this.superType = superType;
        this.subTypes = subTypes;
        this.subValues = subValues;
        if(this.subTypes.length != this.subValues.length) console.error("Impropper Number of types and values!")
    }

    /**
     * Add a subtype to the contained super type
     * @param {motorConfig} subType the type of subvariable to add
     * @param {string} subValue the value of the subvalue being added
     * @returns 
     */
    addSubValue(subType, subValue){
        this.subTypes.push(subType);
        this.subValues.push(subValue);
        return this;
    }

    /**
     * Get the motor configuration as a string
     * @returns {string} the configuration as a string
     */
    getAsString(){
        let totalValueList = "";
        for(let i = 0; i < this.subTypes.length; i++){
            totalValueList += `\n\t\t\t\t.with${this.subTypes[i]}(${this.subValues[i]})`
        }
        return `.with${this.superType}(\n\t\t\t\t\tnew ${this.superType}Configs()${totalValueList})`
    }
}

/**Structure to hold values for a subsystem constant */
class subsystemConstant{
    /**
     * Create a new subsystem constant
     * @param {string} type type of the constant 
     * @param {string} name name of the constant
     * @param {string} value value of the constant
     */
    constructor(type, name, value){
        this.type = type;
        this.name = name;
        this.value = value;
    }
}