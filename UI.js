// define all UI elements
let marginSpacing = 10;
let curColors;

let motorMenu;
let motorScrollBar;

let mouseBounds;

let addMotorButton;
let addMotorMenu;
let submitMotorButton;
let motorNameBox;

let subsystemTitleInput;

let allMotorLogVariables = ["Position","Velocity","PositionClosedLoopError","VelocityClosedLoopError","SupplyCurrent","Connected","Temperature"];
let valuedMotorConfigVariables = ["CAN ID", "SupplyCurrentLimit","StatorCurrentLimit","KP","KS","KV","SensorToMechanismRatio"];
let booleanMotorConfigVariables = ["Include Default Feedback","Inverted"];
let exclusiveMotorConfigVariables = [["x44","x60"],["Position Controlled","Velocity Controlled"]];
let numMotors = 0;

let constantsMenu;
let constantList;

let addConstantButton;
let addConstantMenu;
let submitConstantButton;
let constantNameBox;
let constantValueBox;
let buttonHasBeenPressed = false;

let saveSubsystemFilesButton;
let motorValueSaves = [];
let constantSave;

let screenMenuW = 1920;
let screenMenuH = 1080;

let screenMenu;

let copiedMotor = null;

/**Define fundemental UI elements */
function initializeUI(){
    //global values
    screenMenu = new menu(new bounds(0, 0, screenMenuW, screenMenuH), "");
    curColors = new colorScheme([50, 50, 50], [60, 60, 60], [ 255,103,31], [120, 120, 120]);
    mouseBounds = new bounds(mouseX - 1, mouseY - 1, 2, 2);

    // define constant menu elements
    constantsMenu = new menu(new bounds(screenMenuW - screenMenuW/5, 0, screenMenuW/5, screenMenuH), "Constants");
    constantList = new scrollingList(constantsMenu.bounds.copyDimensions().addPosition(marginSpacing, marginSpacing + screenMenuH/8).addSize(-marginSpacing*2, -((screenMenuH/8)+marginSpacing*2)), 15, [], scrollingList.scrollVertical);
    
    constantSave = new valueSave("Constants");

    constantsMenu.addElement(constantList);

    // define add constant menu
    addConstantMenu = new menu(new bounds(screenMenuW/2-screenMenuW/10, screenMenuH/2-screenMenuH/10, screenMenuW/5, screenMenuH/5));
    submitConstantButton = new button(new bounds(screenMenuW/2 - screenMenuW/40, screenMenuH/2 + screenMenuH/10 + marginSpacing, screenMenuW/20, screenMenuH/18), "Add Constant");
    addConstantButton = new button(new bounds(screenMenuW - screenMenuW/5 + marginSpacing * 5, 50 + marginSpacing, screenMenuW/5 - marginSpacing*10, 50), "Add Constant");
    constantNameBox = new textArea(addConstantMenu.bounds.copyDimensions().addSize(-screenMenuW/30, -screenMenuH/8).addPosition(screenMenuW/60, marginSpacing));
    constantValueBox = new textArea(addConstantMenu.bounds.copyDimensions().addSize(-screenMenuW/30, -screenMenuH/8).addPosition(screenMenuW/60, marginSpacing*2 + screenMenuH/12));
    
    constantNameBox.textInput.style('text-align', 'center');
    constantNameBox.textInput.style('font-size', '20px');
    constantNameBox.textInput.style('color', `rgba(${curColors.contrast})`);
    constantNameBox.textInput.style('background-color', `rgba(${curColors.primary})`);
    constantNameBox.textInput.value("Name");

    constantValueBox.textInput.style('text-align', 'center');
    constantValueBox.textInput.style('font-size', '20px');
    constantValueBox.textInput.style('color', `rgba(${curColors.contrast})`);
    constantValueBox.textInput.style('background-color', `rgba(${curColors.primary})`);
    constantValueBox.textInput.value("Value");

    // bind button actions
    submitConstantButton.onPress(()=> {
        let newMenu = new menu(new bounds(0, 0, 120, 60), "");
        let removeButton = new button(new bounds(5, 10, 20, 40), "X")
        let nameArea = new textArea(new bounds(30, 10, 50, 20));
        let valueArea = new textArea(new bounds(85, 10, 25, 20));

        // create new UI elements according to the values from the new constant menu
        nameArea.textInput.value(constantNameBox.textInput.value());
        valueArea.textInput.value(constantValueBox.textInput.value());

        nameArea.textInput.style('color', `rgba(50, 50, 50)`);
        nameArea.textInput.style('background-color', `rgba(${curColors.contrast})`);
        
        valueArea.textInput.style('color', `rgba(50, 50, 50)`);
        valueArea.textInput.style('background-color', `rgba(${curColors.contrast})`);

        nameArea.onUpdate(() => constantSave.updateValue(nameArea.value(), valueArea.value()));

        newMenu.addElement(removeButton);
        newMenu.addElement(nameArea);
        newMenu.addElement(valueArea);

        constantList.addElement(newMenu);
        removeButton.onPress(() => constantList.removeElement(constantList.elements.indexOf(newMenu)));
        constantNameBox.textInput.value("Name");
        constantValueBox.textInput.value("Value");
        addConstantMenu.hide();
    });
    addConstantButton.onPress(() => addConstantMenu.show());

    // add all elements
    addConstantMenu.addElement(submitConstantButton);
    addConstantMenu.addElement(constantNameBox);
    addConstantMenu.addElement(constantValueBox);
    addConstantMenu.hide();

    // define motor menu elements
    motorMenu = new menu(new bounds(0, 0, screenMenuW/5, screenMenuH), "Motors");
    motorScrollBar = new tabScrollBar(new bounds(marginSpacing, marginSpacing + 50, (screenMenuW/5) - (marginSpacing*2), 40 + marginSpacing*2), 5);

    // add main elements to menu
    motorMenu.addElement(motorScrollBar);

    // define add motor menu
    addMotorMenu = new menu(new bounds(screenMenuW/2-screenMenuW/10, screenMenuH/2-screenMenuH/10, screenMenuW/5, screenMenuH/5));
    submitMotorButton = new button(new bounds(screenMenuW/2 - screenMenuW/40, screenMenuH/2 + screenMenuH/10, screenMenuW/20, screenMenuH/20), "Add Motor");
    addMotorButton = new button(new bounds(screenMenuW/5 - (90+marginSpacing), marginSpacing, 90, 40), "Add Motor");
    motorNameBox = new textArea(addMotorMenu.bounds.copyDimensions().addSize(-screenMenuW/30, -screenMenuW/30).addPosition(screenMenuW/60, screenMenuH/30));
    
    motorNameBox.textInput.style('text-align', 'center');
    motorNameBox.textInput.style('font-size', '30px');
    motorNameBox.textInput.style('color', `rgba(${curColors.contrast})`);
    motorNameBox.textInput.style('background-color', `rgba(${curColors.primary})`);
    motorNameBox.textInput.value("Motor_1");

    // bind button actions
    submitMotorButton.onPress(()=> {
        motorScrollBar.addTab(constructMotorMenu(motorNameBox.value())); 
        addMotorMenu.hide();
        motorNameBox.textInput.value("Motor_"+numMotors);
        motorScrollBar.setCurrentTab(numMotors-1);
    });
    addMotorButton.onPress(() => addMotorMenu.show());

    // add all elements
    addMotorMenu.addElement(submitMotorButton);
    addMotorMenu.addElement(motorNameBox);
    addMotorMenu.hide();

    // define and style subsystem title
    subsystemTitleInput = new textArea(new bounds(screenMenuW/2 - screenMenuW/10, marginSpacing, screenMenuW/5, screenMenuH / 8));
    subsystemTitleInput.textInput.style('text-align', 'center');
    subsystemTitleInput.textInput.style('font-size', '50px');
    subsystemTitleInput.textInput.style('color', `rgba(${curColors.contrast})`);
    subsystemTitleInput.textInput.style('background-color', `rgba(${curColors.primary})`);
    subsystemTitleInput.textInput.value("Subsystem");

    // define and style save button
    saveSubsystemFilesButton = new button(new bounds(screenMenuW/2-screenMenuW/15, marginSpacing*3+screenMenuH/8, screenMenuW/7.5, screenMenuH/15), "Save");
    saveSubsystemFilesButton.onPress(()=>{
        fileManager.saveAllFiles(getSubsystem());
    });
    
    for(let e of element.allElements){
        if(e != screenMenu) screenMenu.addElement(e);
    }

    screenMenu.bounds.setSize(width, height);

    // add filler motor tab
    motorScrollBar.addTab(constructMotorMenu("Example"));
    motorScrollBar.setCurrentTab(0);
}

/**
 * Create a new motor menu
 * @param {*} motorName the name of the motor that is being created
 * @returns {menu} the new created menu
 */
function constructMotorMenu(motorName){
    numMotors ++;

    // define basic UI elements
    let newMotorMenu = new menu(motorMenu.bounds.copyDimensions().addPosition(marginSpacing, 120).addSize(-marginSpacing*2, -(120 + marginSpacing)), motorName);
    newMotorMenu.copyType = "motor";

    let logMenu = new menu(newMotorMenu.bounds.copyDimensions().addPosition(0, 130).addSize(0, -130), "Logged Variables");
    let configMenu = new menu(newMotorMenu.bounds.copyDimensions().addPosition(0, 130).addSize(0, -130), "Config Values");

    let listOfLogVariables = new scrollingList(logMenu.bounds.copyDimensions().addPosition(0, 60).addSize(0, -60), 15, [], scrollingList.scrollVertical);
    let listOfConfigVariables = new scrollingList(configMenu.bounds.copyDimensions().addPosition(0, 60).addSize(0, -60), 15, [], scrollingList.scrollVertical);

    let removeButton = new button(newMotorMenu.bounds.copyDimensions().addPosition(marginSpacing, newMotorMenu.bounds.h - 30 - marginSpacing).setSize(120, 30), "Delete Motor");
    let configOrLogScrollBar = new tabScrollBar(newMotorMenu.bounds.copyDimensions().addPosition(marginSpacing, 60).setSize(newMotorMenu.bounds.w-marginSpacing*2, 60), 3);
    let titleChangeTextBox = new textArea(newMotorMenu.bounds.copyDimensions().addPosition(marginSpacing, marginSpacing).setSize(newMotorMenu.bounds.w-marginSpacing*2, 40));

    let newMotorSave = new valueSave(motorName);
    motorValueSaves.push(newMotorSave);

    newMotorMenu.titleChangeTextBox = titleChangeTextBox;
    newMotorMenu.logList = listOfLogVariables;
    newMotorMenu.configList = listOfConfigVariables;
    newMotorMenu.configOrLogScrollBar = configOrLogScrollBar;
    newMotorMenu.motorSave = newMotorSave;

    // populate logged variables menu
    for(let i = 0; i < allMotorLogVariables.length; i++){
        let newLable = new lable(new bounds(0, 0, 50, 30), allMotorLogVariables[i]);
        let newCheckbox = new checkbox(new bounds(40, 0, 10, 30));
        newCheckbox.bindToElement(newLable);

        newCheckbox.saveTarget = newMotorSave;
        newCheckbox.saveKey = allMotorLogVariables[i];
        newCheckbox.button.onPress(() => newMotorSave.updateValue(allMotorLogVariables[i], newCheckbox.value()));

        listOfLogVariables.addElement(newLable);
    }

    // populate config variables menu (text boxes)
    for(let i = 0; i < valuedMotorConfigVariables.length; i++){
        let newLable = new lable(new bounds(0, 0, 50, 40), valuedMotorConfigVariables[i]);
        let newTextArea = new textArea(new bounds(39, 0, 10, 30));

        newTextArea.textInput.style('color', `rgba(${curColors.contrast})`);
        newTextArea.textInput.style('background-color', `rgba(${curColors.primary})`);
        newTextArea.textInput.value("0");

        newTextArea.valueSave = newMotorSave;
        newTextArea.valueKey = valuedMotorConfigVariables[i];
        newTextArea.onUpdate(() => newMotorSave.updateValue(valuedMotorConfigVariables[i], newTextArea.value()));

        newTextArea.bindToElement(newLable);
        listOfConfigVariables.addElement(newLable);
    }
    
    // populate config variables menu (Regular Checkbox)
    for(let i = 0; i < booleanMotorConfigVariables.length; i++){
        let newLable = new lable(new bounds(0, 0, 50, 30), booleanMotorConfigVariables[i]);
        let newCheckbox = new checkbox(new bounds(40, 0, 10, 30));

        newCheckbox.saveTarget = newMotorSave;
        newCheckbox.saveKey = booleanMotorConfigVariables[i];
        newCheckbox.button.onPress(() => newMotorSave.updateValue(booleanMotorConfigVariables[i], newCheckbox.value()));

        newCheckbox.bindToElement(newLable);
        listOfConfigVariables.addElement(newLable);
    }

    // populate config variables menu (Checkbox that toggles other checkboxes, mutualy excluisive)
    for(let i = 0; i < exclusiveMotorConfigVariables.length; i++){
        let newLable1 = new lable(new bounds(0, 0, 50, 30), exclusiveMotorConfigVariables[i][0]);
        let newLable2 = new lable(new bounds(0, 0, 50, 30), exclusiveMotorConfigVariables[i][1]);
        let newCheckbox1 = new checkbox(new bounds(40, 0, 10, 30));
        let newCheckbox2 = new checkbox(new bounds(40, 0, 10, 30));

        newCheckbox1.bindToElement(newLable1);
        newCheckbox2.bindToElement(newLable2);
        
        newCheckbox1.makeExclusive(newCheckbox2);

        newCheckbox1.saveTarget = newMotorSave;
        newCheckbox1.saveKey = exclusiveMotorConfigVariables[i][0];
        newCheckbox1.secondarySaveKey = exclusiveMotorConfigVariables[i][1];

        newCheckbox2.saveTarget = newMotorSave;
        newCheckbox2.saveKey = exclusiveMotorConfigVariables[i][1];
        newCheckbox2.secondarySaveKey = exclusiveMotorConfigVariables[i][0];

        newCheckbox1.button.onPress(() => {
            newMotorSave.updateValue(exclusiveMotorConfigVariables[i][0], newCheckbox1.value());
            newMotorSave.updateValue(exclusiveMotorConfigVariables[i][1], newCheckbox2.value());
        });
        newCheckbox2.button.onPress(() => {
            newMotorSave.updateValue(exclusiveMotorConfigVariables[i][0], newCheckbox1.value());
            newMotorSave.updateValue(exclusiveMotorConfigVariables[i][1], newCheckbox2.value());
        });

        listOfConfigVariables.addElement(newLable1);
        listOfConfigVariables.addElement(newLable2);
    }

    titleChangeTextBox.textInput.style('text-align', 'center');
    titleChangeTextBox.textInput.style('font-size', '30px');
    titleChangeTextBox.textInput.style('color', `rgba(${curColors.contrast})`);
    titleChangeTextBox.textInput.style('background-color', `rgba(${curColors.primary})`);
    titleChangeTextBox.textInput.value(`${motorName}`);

    titleChangeTextBox.onUpdate(() => {
        newMotorMenu.lable = titleChangeTextBox.value();
        const tabButton = motorScrollBar.selectionList.elements[motorScrollBar.tabs.indexOf(newMotorMenu)];
        if(tabButton) tabButton.lable = titleChangeTextBox.value();
    });

    // combine all elements to one menu

    logMenu.addElement(listOfLogVariables);
    configMenu.addElement(listOfConfigVariables);

    configOrLogScrollBar.addTab(logMenu);
    configOrLogScrollBar.addTab(configMenu);

    removeButton.onPress(() => {
        if(motorScrollBar.tabs.length > 1) {
            motorScrollBar.removeTab(motorScrollBar.tabs.indexOf(newMotorMenu));
            motorValueSaves.splice(motorValueSaves.indexOf(newMotorSave), 1);
            newMotorMenu.hide();
            numMotors --;
        }});

    newMotorMenu.addElement(configOrLogScrollBar);
    newMotorMenu.addElement(removeButton);
    newMotorMenu.addElement(titleChangeTextBox);
    
    windowResized();

    return newMotorMenu;
}

/**
 * Copies the state of one motor menu onto another
 * @param {menu} sourceMenu the menu to copy
 * @param {menu} targetMenu the menu which is pasted to
 * @returns 
 */
function copyMotorMenuState(sourceMenu, targetMenu){
    if(!sourceMenu || !targetMenu) return;

    targetMenu.lable = sourceMenu.lable;
    targetMenu.titleChangeTextBox.textInput.value(sourceMenu.titleChangeTextBox.value());

    targetMenu.motorSave.values = [];
    for(let entry of sourceMenu.motorSave.values){
        targetMenu.motorSave.updateValue(entry[0], entry[1]);
    }

    if(sourceMenu.configOrLogScrollBar && targetMenu.configOrLogScrollBar){
        targetMenu.configOrLogScrollBar.setCurrentTab(sourceMenu.configOrLogScrollBar.currentTab);
    }

    for(let i = 0; i < sourceMenu.logList.elements.length; i++){
        const sourceLabel = sourceMenu.logList.elements[i];
        const targetLabel = targetMenu.logList.elements[i];
        if(!sourceLabel || !targetLabel) continue;

        const sourceCheckbox = sourceLabel.boundElements.find((el) => el instanceof checkbox);
        const targetCheckbox = targetLabel.boundElements.find((el) => el instanceof checkbox);

        if(sourceCheckbox && targetCheckbox){
            targetCheckbox.setValue(sourceCheckbox.value());
            if(targetCheckbox.saveTarget && targetCheckbox.saveKey !== undefined){
                targetCheckbox.saveTarget.updateValue(targetCheckbox.saveKey, targetCheckbox.value());
            }
        }
    }

    for(let i = 0; i < sourceMenu.configList.elements.length; i++){
        const sourceLabel = sourceMenu.configList.elements[i];
        const targetLabel = targetMenu.configList.elements[i];
        if(!sourceLabel || !targetLabel) continue;

        const sourceBound = sourceLabel.boundElements.find((el) => el instanceof textArea || el instanceof checkbox);
        const targetBound = targetLabel.boundElements.find((el) => el instanceof textArea || el instanceof checkbox);

        if(sourceBound instanceof textArea && targetBound instanceof textArea){
            targetBound.textInput.value(sourceBound.value());
            if(targetBound.valueSave && targetBound.valueKey !== undefined){
                targetBound.valueSave.updateValue(targetBound.valueKey, targetBound.value());
            }
        }
        else if(sourceBound instanceof checkbox && targetBound instanceof checkbox){
            targetBound.setValue(sourceBound.value());
            if(targetBound.saveTarget && targetBound.saveKey !== undefined){
                targetBound.saveTarget.updateValue(targetBound.saveKey, targetBound.value());
            }
            if(targetBound.secondarySaveKey !== undefined){
                targetBound.saveTarget.updateValue(targetBound.secondarySaveKey, targetBound.value());
            }
        }
    }
}

/**
 * Copies the style applied to one HTML element onto another
 * @param {*} sourceInput the element to copy the style of
 * @param {*} targetInput the element to paste thhe style onto
 * @returns 
 */
function copyInputStyles(sourceInput, targetInput) {
    if (!sourceInput || !targetInput) return;
    const sourceElt = sourceInput.elt;
    const targetElt = targetInput.elt;
    if (!sourceElt || !targetElt) return;

    const styleText = sourceElt.getAttribute("style");
    if (styleText) targetElt.setAttribute("style", styleText);

    if (sourceElt.className) targetElt.className = sourceElt.className;
    if (sourceElt.id) targetElt.id = sourceElt.id;
}

/**
 * Handles simple keybinds not handled by elements themselves
 */
function keyPressed(){
    if(keyIsDown(27)){
        addMotorMenu.hide();
        addConstantMenu.hide();
    }

    // ctrl
    if(keyIsDown(17)){
        if(keyIsDown(67)) copiedMotor = motorScrollBar.tabs[motorScrollBar.currentTab]; // copy
        if(keyIsDown(86)) copiedMotor = motorScrollBar.addTab(copiedMotor.copy()); // copy
    }
}

/**Class to store relevant values under a provided name and key */
class valueSave{
    /**
     * Creates an instance of valueSave
     * @param {string} name The name to associate with this saved value collection
     */
    constructor(name){
        this.name = name;
        this.values = [];
    }

    /**
     * Update or insert a value under a specific key
     * @param {string} key The key associated with the value
     * @param {*} value The value to save
     */
    updateValue(key, value){
        let keyAlreadyExists = false;
        for(let v of this.values){
            if(v[0] == key) {
                v[1] = value;
                keyAlreadyExists = true;
            }   
        }
        if(!keyAlreadyExists) this.values.push([key, value]);
    }

    /**
     * Get a previously saved value by key
     * @param {string} key The key to retrieve
     * @returns {*} The saved value or undefined if it does not exist
     */
    getValue(key){
        for(let v of this.values){
            if(v[0] == key) return v[1];
        }
        console.log("Requested but failed to find value at key: " + key)
        return undefined;        
    }
}

/**Class to store the primary, secondary, contrast, and outline colors */
class colorScheme{
    /**
     * Creates an instance of colorScheme
     * @param {number[]} primary The primary color values
     * @param {number[]} secondary The secondary color values
     * @param {number[]} contrast The contrast color values
     * @param {number[]} outline The outline color values
     */
    constructor(primary, secondary, contrast, outline){
        this.primary = primary;
        this.secondary = secondary;
        this.contrast = contrast;
        this.outline = outline;
    }
}

/**Class to represent a rectangular bounds object */
class bounds{
    /**
     * Creates an instance of bounds
     * @param {number} x The x position
     * @param {number} y The y position
     * @param {number} w The width
     * @param {number} h The height
     */
    constructor(x, y, w, h){
        this.x = x;
        this.y = y;
        this.w = w;
        this.h = h;
        this.maxX = this.x + this.w;
        this.maxY = this.y + this.h;
        this.followers = [];
        this.follower = undefined;
    }
    
    /**
     * Set the position of the bounds
     * @param {number} x The new x position
     * @param {number} y The new y position
     * @returns {bounds} This bounds instance
     */
    setPosition(x, y){
        this.x = x;
        this.y = y;
        for(let f of this.followers){
            f.updateRelativePosition(x, y);
        }
        this.maxX = this.x + this.w;
        this.maxY = this.y + this.h;    
        return this;
    }
    
    /**
     * Set the size of the bounds
     * @param {number} w The new width
     * @param {number} h The new height
     * @returns {bounds} This bounds instance
     */
    setSize(w, h){
        for(let f of this.followers){
            f.updateRelativeSize(w, h);
        }
        this.w = w;
        this.h = h;
        this.maxX = this.x + this.w;
        this.maxY = this.y + this.h;
        return this;
    }

    /**
     * Updates the relative position of all bounds folowers
     */
    updateFolowers(){
        for(let f of this.followers){
            f.updateRelativePosition(this.x, this.y);
            f.updateRelativeSize(this.w, this.h);
        }
        
    }
    
    /**
     * Add to the current position
     * @param {number} x The amount to add to x
     * @param {number} y The amount to add to y
     * @returns {bounds} This bounds instance
     */
    addPosition(x, y){
        this.setPosition(this.x + x, this.y + y);
        return this;
    }

    /**
     * Add to the current size
     * @param {number} w The amount to add to width
     * @param {number} h The amount to add to height
     * @returns {bounds} This bounds instance
     */
    addSize(w, h){
        this.setSize(this.w + w, this.h + h);
        return this;
    }
    
    /**
     * Add a follower bounds object that tracks this bounds
     * @param {bounds} bounds The bounds object to add as a follower
     * @returns {bounds} This bounds instance
     */
    addFollower(bounds){
        this.followers.push(new boundsFollower(bounds, this));
        return this;
    }
    
    /**
     * Create a new follower bounds object with an offset
     * @param {number} offsetX The x offset from this bounds
     * @param {number} offsetY The y offset from this bounds
     * @param {number} w The width of the new follower bounds
     * @param {number} h The height of the new follower bounds
     * @returns {bounds} The created follower bounds
     */
    createFollower(offsetX, offsetY, w, h){
        let newBounds = new bounds(this.x + offsetX, this.y + offsetY, w, h);
        this.addFollower(newBounds);
        return newBounds;
    }
    
    /**
     * Copy the current dimensions into a new bounds object
     * @returns {bounds} A new bounds object with the same dimensions
     */
    copyDimensions(){
        return new bounds(this.x, this.y, this.w, this.h);
    }
    
    /**
     * Check if this bounds is completely within another bounds
     * @param {bounds} bounds The bounds to compare with
     * @returns {boolean} Whether this bounds is fully contained
     */
    isCompletelyWithin(bounds){
        return (this.x > bounds.x && this.maxX < bounds.maxX && this.y > bounds.y && this.maxY < bounds.maxY);
    }
    
    /**
     * Check if this bounds overlaps another bounds
     * @param {bounds} bounds The bounds to compare with
     * @returns {boolean} Whether the bounds intersect
     */
    isPartiallyWithin(bounds){
        return (this.x < bounds.maxX && this.maxX > bounds.x && this.y < bounds.maxY && this.maxY > bounds.y);
    }
    
    /**
     * Create an empty bounds object
     * @returns {bounds} An empty bounds object
     */
    empty(){
        return new bounds(0, 0, 0, 0);
    }
    
    /**
     * Draw the bounds outline for debugging
     */
    drawOutline(){
        push();
        noFill();
        stroke(255, 0, 0);
        rect(this.x, this.y, this.w, this.h);
        pop();
    }
    
    /**
     * Estimate the largest text size that fits within the bounds for a given string
     * @param {string} string The string to measure
     * @returns {number} The max text size that fits
     */
    getMaxTextSizeForString(string){
        if(string.length <= 0) return 8;

        let titleSize = min(this.h, this.w / max(1, string.length * 0.7));
        return constrain(titleSize, 8, min(this.h - marginSpacing, 45));
    }
}

/**Class to link one bounds object to another so it follows its position and size changes */
class boundsFollower{
/**
     * Creates an instance of boundsFollower
     * @param {bounds} bounds The bounds object to follow
     * @param {bounds} boundsToFollow The bounds object that should be followed
     */
    constructor(bounds, boundsToFollow){
        this.bounds = bounds;
        this.boundsToFollow = boundsToFollow;

        this.baseOffsetX = this.bounds.x - this.boundsToFollow.x;
        this.baseOffsetY = this.bounds.y - this.boundsToFollow.y;
        this.baseParentW = this.boundsToFollow.w;
        this.baseParentH = this.boundsToFollow.h;
        this.baseChildW = this.bounds.w;
        this.baseChildH = this.bounds.h;

        this.bounds.follower = this;
    }

    /**
     * Update the follower size based on the followed bounds size
     * @param {number} newW The new width of the followed bounds
     * @param {number} newH The new height of the followed bounds
     */
    updateRelativeSize(newW, newH){
        const scaleW = this.baseParentW <= 0 ? 1 : newW / this.baseParentW;
        const scaleH = this.baseParentH <= 0 ? 1 : newH / this.baseParentH;

        this.bounds.setSize(this.baseChildW * scaleW, this.baseChildH * scaleH);
        this.bounds.setPosition(
            this.boundsToFollow.x + this.baseOffsetX * scaleW,
            this.boundsToFollow.y + this.baseOffsetY * scaleH
        );
    }

    /**
     * Update the follower position based on the followed bounds position
     * @param {number} newX The new x position of the followed bounds
     * @param {number} newY The new y position of the followed bounds
     */
    updateRelativePosition(newX, newY){
        const scaleW = this.baseParentW <= 0 ? 1 : this.boundsToFollow.w / this.baseParentW;
        const scaleH = this.baseParentH <= 0 ? 1 : this.boundsToFollow.h / this.baseParentH;

        this.bounds.setPosition(
            newX + this.baseOffsetX * scaleW,
            newY + this.baseOffsetY * scaleH
        );
    }
}

/**Class to animate a bounds object over time */
class boundsAnimation{
    static linear=0;

    /**
     * Creates an instance of boundsAnimation
     * @param {bounds} bounds The bounds object to animate
     * @param {bounds} targetBounds The target bounds
     * @param {number} durationSeconds The animation duration in seconds
     * @param {*} easing The easing function or mode to use
     */
    constructor(bounds, targetBounds, durationSeconds, easing){
        this.bounds = bounds;
        this.targetBounds = targetBounds;
        this.durationFrames = durationSeconds*60;
        this.easing = easing;
        this.isFinished = false;
    }

    /** Run the animation for one frame*/
    runAnimation(){
        switch(this.easing){
            case linear:
                let newX = (this.targetBounds.x - this.bounds.x)/this.duration;
                let newY = (this.targetBounds.y - this.bounds.y)/this.duration;
                
                let newW = (this.targetBounds.w - this.bounds.w)/this.duration;
                let newH = (this.targetBounds.h - this.bounds.h)/this.duration;
                
                this.bounds.setPosition(newX, newY);
                this.bounds.setSize(newW, newH);
                break;
        }
        if(abs(this.targetBounds.x - this.bounds.y)+abs(this.targetBounds.x - this.bounds.y)+abs(this.targetBounds.w - this.bounds.w)+abs(this.targetBounds.h - this.bounds.h) < 5){
            this.bounds.setPosition(this.targetBounds.x, this.targetBounds.y);
            this.bounds.setSize(this.targetBounds.w, this.targetBounds.h);
            this.isFinished = true;
        }
    }
}

/**Base class for UI elements that can be shown, hidden, and bound to other elements */
class element{
    static left=0;
    static right=1;
    static up=2;
    static down=3;
    static allElements = [];
    static newElements = [];

    /**
     * Creates an instance of element
     * @param {bounds} bounds The bounds of the element
     */
    constructor(bounds){
        this.extendedBounds = bounds;
        this.bounds = bounds;
        this.isVisible = true;
        this.currentAnimation = undefined;
        this.boundElements = [];
        element.allElements.push(this);
        element.newElements.push(this);
    }
    
    /**
     * Show the element and any bound elements
     */
    show(){
        this.isVisible = true;
        for(let e of this.boundElements){
            e.show();
        }
    }

    /**
     * Hide the element and any bound elements
     */
    hide(){
        this.isVisible = false;
        for(let e of this.boundElements){
            e.hide();
        }
    }

    /**
     * Bind this element to a bounds object
     * @param {bounds} bounds The bounds object to follow
     */
    bindToBounds(bounds){
        bounds.addFollower(this.bounds);
    }

    /**
     * Bind this element to another element so it follows that element's bounds
     * @param {element} element The element to bind to
     */
    bindToElement(element){
        element.bounds.addFollower(this.bounds);
        element.boundElements.push(this);
    }

    /**
     * Minimize the element in a given direction
     * @param {number} direction The direction to minimize toward
     * @returns {boundsAnimation} The created animation object
     */
    minmize(direction){
        this.extendedBounds = this.bounds;
        let targetBounds = this.bounds.copyDimensions;
        switch(direction){
            case left:
                targetBounds.w = 0;
                break;
            case right:
                targetBounds.w = 0;
                targetBounds.x = this.bounds.maxX;
                break;
            case up:
                targetBounds.h = 0;
                break;
            case down:
                targetBounds.h = 0;
                targetBounds.y = this.bounds.maxY;
                break;
        }
        let newAnimation = new boundsAnimation(this.bounds, targetBounds, 0.5, boundsAnimation.linear);
        this.currentAnimation = newAnimation;
        return newAnimation;
    }

    /**
     * Maximize the element back to its extended bounds
     * @returns {boundsAnimation} The created animation object
     */
    maximize(){
        let targetBounds = this.extendedBounds.copyDimensions;
        let newAnimation = new boundsAnimation(this.bounds, targetBounds, 0.5, boundsAnimation.linear);
        this.currentAnimation = newAnimation;
        this.show();
        return newAnimation;
    }     

    /**
     * Draw the element and run any active animation
     */   
    draw(){
        if(this.currentAnimation != undefined){
            this.currentAnimation.runAnimation();
            if(this.currentAnimation.isFinished) {
                this.currentAnimation = undefined;
                if(this.bounds.w == 0 || this.bounds.h == 0) this.hide();
                else this.show();
            }
        }
    }

    /**
     * Draw all visible elements
     */
    static updateAllElements(){
        for(let e of element.allElements){
            if(e.isVisible == true && e != screenMenu) e.draw();
        }
    }

    /**
     * Create a copy of this element and transfer its shared state.
     * @returns {element} A copied element instance.
     */
    copy(){
        const newElement = this.createCopy();
        this.copyCommonState(newElement);
        return newElement;
    }

    /**
     * Create a new instance of this element type using the current bounds.
     * @returns {element} A new element instance.
     */
    createCopy(){
        return new element(this.bounds.copyDimensions());
    }

    /**
     * Copy shared UI state from this element onto another element, including child elements.
     * @param {element} target The element to receive the copied state.
     * @returns {element} The target element with the copied state applied.
     */
    copyCommonState(target){
        target.extendedBounds = this.extendedBounds.copyDimensions();
        target.bounds = this.bounds.copyDimensions();
        target.isVisible = this.isVisible;
        target.currentAnimation = undefined;
        target.boundElements = [];

        for (let boundElement of this.boundElements) {
            const copiedBoundElement = boundElement.copy();
            target.boundElements.push(copiedBoundElement);
            if (copiedBoundElement && typeof copiedBoundElement.bindToElement === "function") {
                copiedBoundElement.bindToElement(target);
            }
        }

        for (let key of Object.keys(this)) {
            if (
                key === "boundElements" ||
                key === "currentAnimation" ||
                key === "extendedBounds" ||
                key === "bounds" ||
                key === "isVisible"
            ) continue;

            const value = this[key];

            if (value instanceof element) {
                target[key] = value.copy();
                if (target[key] && typeof target[key].bindToElement === "function") {
                    target[key].bindToElement(target);
                }
            }
            else if (Array.isArray(value) && value.every((child) => child instanceof element)) {
                target[key] = [];
                for (let child of value) {
                    const copiedChild = child.copy();
                    target[key].push(copiedChild);
                    if (copiedChild && typeof copiedChild.bindToElement === "function") {
                        copiedChild.bindToElement(target);
                    }
                }
            }
        }

        return target;
    }
}

/**Class to represent a menu container with a title and child elements */
class menu extends element{
    /**
     * Creates an instance of menu
     * @param {bounds} bounds The bounds of the menu
     * @param {string} lable The menu title label
     */
    constructor(bounds, lable=""){
        super(bounds);
        this.elements = [];
        this.lable = lable;
        this.copyType = null;
    }
    
    /**
     * Add an element to the menu
     * @param {element} element The element to add
     */
    addElement(element){
        element.bindToElement(this);
        this.elements.push(element);
    }

    /**
     * Draw the menu background and title
     */
    draw(){
        super.draw();
        fill(curColors.primary);
        stroke(curColors.outline);
        rect(this.bounds.x, this.bounds.y, this.bounds.w, this.bounds.h);
        fill(curColors.contrast);
        stroke(0);
        textAlign(CENTER);
        const titleHeight = min(24, max(16, this.bounds.h * 0.18));
        textSize(this.bounds.getMaxTextSizeForString(this.lable));
        text(this.lable, this.bounds.x, this.bounds.y + marginSpacing, this.bounds.w, this.bounds.h);
    }

    /**
     * Create a new menu instance for copying.
     * @returns {menu} A copied menu.
     */
    createCopy(){
        return new menu(this.bounds.copyDimensions(), this.lable);
    }

    /**
     * Copy this menu and all of its child elements.
     * @returns {menu} A copied menu instance.
     */
    copy(){
        if(this.copyType === "motor"){
            const newMenu = constructMotorMenu(this.lable);
            copyMotorMenuState(this, newMenu);
            return newMenu;
        }

        const newMenu = this.createCopy();
        this.copyCommonState(newMenu);
        return newMenu;
    }
}

/**Class to represent a clickable button */
class button extends element{
    /**
     * Creates an instance of button
     * @param {bounds} bounds The bounds of the button
     * @param {string} text The button label
     */
    constructor(bounds, text){
        super(bounds);
        this.lable = text;
        this.callbacks = [];
        this.hasBeenPressed = false;
    }

    /**
     * Register a callback to run when the button is pressed
     * @param {Function} callback The callback to invoke
     */
    onPress(callback){
        this.callbacks.push(callback);
    }

    /**
     * Draw the button and handle press interaction
     */
    draw(){
        super.draw();
        fill(curColors.primary);
        if(this.isVisible && mouseBounds.isPartiallyWithin(this.bounds)) {
            fill(curColors.secondary);
            if(mouseIsPressed){
                if(!buttonHasBeenPressed && !this.hasBeenPressed && this.callbacks != []) {
                    for(let callback of this.callbacks){
                        callback();
                    }
                }
                this.hasBeenPressed = true;
                buttonHasBeenPressed = true;
            }
            else this.hasBeenPressed = false;
        }
        else this.hasBeenPressed = false;
        stroke(curColors.outline);
        rect(this.bounds.x, this.bounds.y, this.bounds.w, this.bounds.h);
        fill(curColors.contrast);
        stroke(0);
        textAlign(CENTER, CENTER);
        textSize(this.bounds.getMaxTextSizeForString(this.lable));        
        text(this.lable, this.bounds.x, this.bounds.y, this.bounds.w, this.bounds.h);
        textAlign(CENTER, TOP);
    }

    /**
     * Create a new button instance for copying.
     * @returns {button} A copied button.
     */
    createCopy(){
        return new button(this.bounds.copyDimensions(), this.lable);
    }

    /**
     * Copy this button and preserve its callbacks.
     * @returns {button} A copied button instance.
     */
    copy(){
        const newButton = this.createCopy();
        this.copyCommonState(newButton);
        newButton.callbacks = [...this.callbacks];
        newButton.hasBeenPressed = this.hasBeenPressed;
        return newButton;
    }
}

/**Class to represent a text input field */
class textArea extends element{
    /**
     * Creates an instance of textArea
     * @param {bounds} bounds The bounds of the text area
     */
    constructor(bounds){
        super(bounds);
        this.textInput = createInput();
        this.textInput.position(this.bounds.x, this.bounds.y);
        this.textInput.size(this.bounds.w, this.bounds.h);
        this.onUpdateCalls = [];
    }

    /**
     * Register a callback to run when the text changes
     * @param {Function} callback The callback to invoke
     */
    onUpdate(callback){
        this.onUpdateCalls.push(callback);
    }

    /**
     * Draw the text area and update its input position and size
     */
    draw(){
        super.draw();
        this.textInput.position(this.bounds.x, this.bounds.y);
        this.textInput.size(this.bounds.w, this.bounds.h);
        for(let callback of this.onUpdateCalls){
            callback();
        }
    }

    /**
     * Get the current input value
     * @returns {string} The current text value
     */
    value(){
        return this.textInput.value();
    }

    /**
     * Show the text area input element
     */
    show(){
        super.show();
        this.textInput.show();
    }

    /**
     * Hide the text area input element
     */
    hide(){
        super.hide();
        this.textInput.hide();
    }
    
    /**
     * Create a new text area instance for copying.
     * @returns {textArea} A copied text area.
     */
    createCopy(){
        return new textArea(this.bounds.copyDimensions());
    }

    /**
     * Copy this text area and preserve its current input value.
     * @returns {textArea} A copied text area instance.
     */
    copy(){
        const newTextArea = this.createCopy();
        this.copyCommonState(newTextArea);
        copyInputStyles(this.textInput, newTextArea.textInput);
        newTextArea.textInput.value(this.textInput.value());
        newTextArea.textInput.position(newTextArea.bounds.x, newTextArea.bounds.y);
        newTextArea.textInput.size(newTextArea.bounds.w, newTextArea.bounds.h);
        newTextArea.onUpdateCalls = [...this.onUpdateCalls];
        return newTextArea;
    }
}

/**Class to represent a toggle checkbox */
class checkbox extends element{
    /**
     * Creates an instance of checkbox
     * @param {bounds} bounds The bounds of the checkbox
     */
    constructor(bounds){
        super(bounds)
        this.bounds = bounds;
        this.text = "[  ]";
        this.button = new button(bounds, this.text);
        this.button.onPress(() => this.toggle())
        this.isSelected = false;
    }

    /**
     * Toggle the checkbox state
     */
    toggle(){
        this.isSelected = !this.isSelected;
        if(this.isSelected) this.text = "[X]";
        else this.text = "[  ]";
    }

    /**
     * Set the checkbox state explicitly
     * @param {boolean} value The new checked state
     */
    setValue(value){
        this.isSelected = value;
        if(this.isSelected) this.text = "[X]";
        else this.text = "[  ]";
    }

    /**
     * Make this checkbox mutually exclusive with another checkbox
     * @param {checkbox} checkbox The other checkbox to pair with
     */
    makeExclusive(checkbox){
        this.button.onPress(()=> checkbox.toggle());
        checkbox.button.onPress(()=> this.toggle());
        this.setValue(true);
    }

    /**
     * Get the current checkbox state
     * @returns {boolean} Whether the checkbox is selected
     */
    value(){
        return this.isSelected;
    }

    /**
     * Draw the checkbox button and update its label
     */
    draw(){
        super.draw();
        this.button.lable = this.text;
    }

    /**
     * Show the checkbox
     */
    show(){
        super.show();
        this.button.show();
    }

    /**
     * Hide the checkbox
     */
    hide(){
        super.hide();
        this.button.hide();
    }
    
    /**
     * Create a new checkbox instance for copying.
     * @returns {checkbox} A copied checkbox.
     */
    createCopy(){
        return new checkbox(this.bounds.copyDimensions());
    }

    /**
     * Copy this checkbox and rebuild its toggle button callback.
     * @returns {checkbox} A copied checkbox instance.
     */
    copy(){
        const newCheckbox = this.createCopy();
        this.copyCommonState(newCheckbox);

        newCheckbox.isSelected = this.isSelected;
        newCheckbox.text = this.text;
        newCheckbox.button.lable = this.text;
        newCheckbox.button.bounds = newCheckbox.bounds.copyDimensions();
        newCheckbox.button.extendedBounds = newCheckbox.bounds.copyDimensions();
        newCheckbox.button.callbacks = [];
        newCheckbox.button.onPress(() => newCheckbox.toggle());

        if (this.saveTarget !== undefined && this.saveKey !== undefined) {
            newCheckbox.saveTarget = this.saveTarget;
            newCheckbox.saveKey = this.saveKey;
            newCheckbox.button.onPress(() => {
                if (newCheckbox.saveTarget) {
                    newCheckbox.saveTarget.updateValue(newCheckbox.saveKey, newCheckbox.value());
                }
            });
        }

        if (this.secondarySaveKey !== undefined) {
            newCheckbox.button.onPress(() => {
                if (newCheckbox.saveTarget) {
                    newCheckbox.saveTarget.updateValue(newCheckbox.secondarySaveKey, newCheckbox.value());
                }
            });
        }

        return newCheckbox;
    }
}

/**Class to display a label within a bounds area */
class lable extends element{
    /**
     * Creates an instance of lable
     * @param {bounds} bounds The bounds of the label
     * @param {string} lable The label text
     */
    constructor(bounds, lable){
        super(bounds);
        this.bounds = bounds;
        this.lable = lable;
        this.lableGetter = undefined;
    }

    /**
     * Set a getter function that provides the label text dynamically
     * @param {Function} getter The getter function
     */
    setLableGetter(getter){
        this.lableGetter = getter;
    }

    /**
     * Draw the label
     */
    draw(){
        super.draw();
        fill(curColors.primary);
        stroke(curColors.outline);
        rect(this.bounds.x, this.bounds.y, this.bounds.w, this.bounds.h);
        fill(curColors.contrast);
        stroke(0);
        textAlign(LEFT);
        
        textSize(this.bounds.getMaxTextSizeForString(this.lable));
        if(this.lableGetter != undefined) this.lable = this.lableGetter();

        const safeWidth = max(1, this.bounds.w - marginSpacing);
        text(this.lable, this.bounds.x + marginSpacing / 2, this.bounds.y, safeWidth, this.bounds.h);
    }
    
    /**
     * Create a new label instance for copying.
     * @returns {lable} A copied label.
     */
    createCopy(){
        return new lable(this.bounds.copyDimensions(), this.lable);
    }

    /**
     * Copy this label and preserve its getter callback.
     * @returns {lable} A copied label instance.
     */
    copy(){
        const newLable = this.createCopy();
        this.copyCommonState(newLable);
        newLable.lableGetter = this.lableGetter;
        return newLable;
    }
}

/**Class to manage a scrollable list of UI elements */
class scrollingList extends element{
    static scrollHorizontal=0;
    static scrollVertical=1;

    /**
     * Creates an instance of scrollingList
     * @param {bounds} bounds The bounds of the list
     * @param {element[]} elements The elements to include
     * @param {number} scrollDirection The direction of scrolling
     */
    constructor(bounds, numElementsDisplayed, elements=[], scrollDirection=scrollingList.scrollHorizontal){
        super(bounds);
        this.elements = elements;
        this.scrollDirection = scrollDirection;
        this.numElementsDisplayed = numElementsDisplayed;
        this.scrollPosition = 0; // 0 -> length of list
        for(let e of this.elements){
            e.bindToElement(this);
        }

        this.elementWidth = this.bounds.w - (marginSpacing*2);
        this.elementHeight = 40;

        if(this.scrollDirection == scrollingList.scrollHorizontal){
            this.elementWidth = (this.bounds.w - (marginSpacing*(1+this.numElementsDisplayed))) / numElementsDisplayed;
        }
        else{
            this.elementHeight = (this.bounds.h - (marginSpacing*(1+this.numElementsDisplayed))) / numElementsDisplayed;
        }
    }
    /**
     * Update the element bounds positions based on the current scroll position
     */
    updateElementBounds(){
        let totalWidth = 0;

        this.elementWidth = this.bounds.w - (marginSpacing*2);
        this.elementHeight = this.bounds.h - (marginSpacing*2);

        if(this.scrollDirection == scrollingList.scrollHorizontal) this.elementWidth = (this.bounds.w - (marginSpacing*(1+this.numElementsDisplayed))) / this.numElementsDisplayed;
        else this.elementHeight = (this.bounds.h - (marginSpacing*(1+this.numElementsDisplayed))) / this.numElementsDisplayed;

        for(let i = 0; i < this.scrollPosition; i++){
            this.elements[i].hide();
        }
        for(let i = this.scrollPosition; i < this.elements.length; i++){
            if(this.elements.length == 0) break;
            this.elements[i].show();
            let newBounds;
            if(this.scrollDirection == scrollingList.scrollVertical){
                newBounds = new bounds(
                    this.bounds.x + marginSpacing,
                    this.bounds.y + marginSpacing+((i-this.scrollPosition)*(this.elementHeight+marginSpacing)),
                    this.elementWidth,
                    this.elementHeight);
            }
            else{
                newBounds = new bounds(
                    this.bounds.x + (totalWidth) + marginSpacing,
                    this.bounds.y + marginSpacing,
                    this.elementWidth,
                    this.elementHeight);
                totalWidth += this.elementWidth + marginSpacing;
            }
            this.elements[i].bounds.setPosition(newBounds.x, newBounds.y);
            this.elements[i].bounds.setSize(newBounds.w, newBounds.h);

            if(newBounds.maxX > this.bounds.maxX || newBounds.maxY > this.bounds.maxY){
                for(let j = i; j < this.elements.length; j++){
                    this.elements[j].hide();
                }
                break;
            }
        }
    }

    /**
     * Remove an element from the list
     * @param {number} index The index of the element to remove
     */
    removeElement(index){
        this.elements[index].hide()
        this.elements.splice(index, 1);
        this.updateElementBounds();
    }

    /**
     * Add an element to the list
     * @param {element} element The element to add
     */
    addElement(element){
        this.elements.push(element);
        element.bindToElement(this);
        this.updateElementBounds();
        this.scrollForward(1);
    }
    
    /**
     * Scroll the list forward by a given amount
     * @param {number} amount The number of items to scroll
     */
    scrollForward(amount){
        this.scrollPosition += int(amount);
        this.scrollPosition = constrain(this.scrollPosition, 0, max(this.elements.length-(this.numElementsDisplayed), 0))
        this.updateElementBounds();
    }

    /**
     * Scroll the list backward by a given amount
     * @param {number} amount The number of items to scroll
     */
    scrollBackward(amount){
        this.scrollPosition -= int(amount);
        this.scrollPosition = constrain(this.scrollPosition, 0, this.elements.length-(this.numElementsDisplayed))
        this.updateElementBounds();
    }

    /**
     * Draw the scrolling list background and handle mouse wheel scrolling
     */
    draw(){
        super.draw();
        fill(curColors.secondary);
        stroke(curColors.outline);
        rect(this.bounds.x, this.bounds.y, this.bounds.w, this.bounds.h);
        if(mouseBounds.isCompletelyWithin(this.bounds)){
            if(mouseScrolled > 0) this.scrollForward(1);
            if(mouseScrolled < 0) this.scrollBackward(1);
        }
    }

    /**
     * Create a new scrolling list instance for copying.
     * @returns {scrollingList} A copied scrolling list.
     */
    createCopy(){
        return new scrollingList(this.bounds.copyDimensions(), this.numElementsDisplayed, [], this.scrollDirection);
    }

    /**
     * Copy this scrolling list and all of its child elements.
     * @returns {scrollingList} A copied scrolling list instance.
     */
    copy(){
        const newList = this.createCopy();
        this.copyCommonState(newList);
        newList.scrollPosition = this.scrollPosition;
        return newList;
    }
}

/**Class to manage a horizontal tab bar that switches between menus */
class tabScrollBar extends element{
    /**
     * Creates an instance of tabScrollBar
     * @param {bounds} bounds The bounds of the tab bar
     */
    constructor(bounds, numElementsDisplayed){
        super(bounds);
        this.tabs = [];
        this.selectionList = new scrollingList(bounds.copyDimensions(), numElementsDisplayed);
        this.selectionList.bindToElement(this);
        this.currentTab = 0;
    }

    /**
     * Add a tab and its associated menu
     * @param {menu} menu The menu to add as a tab
     */
    addTab(menu){
        let newButton = new button(new bounds(0, 0, 0, 0), menu.lable);
        newButton.onPress(() => this.setCurrentTab(this.selectionList.elements.indexOf(newButton)));
        this.selectionList.addElement(newButton);

        this.tabs.push(menu);
        menu.bindToElement(this);

        menu.hide();
    }

    /**
     * Remove a tab by index
     * @param {number} index The index of the tab to remove
     */
    removeTab(index){
        this.selectionList.removeElement(index)
        this.tabs.splice(index, 1);
        this.currentTab = index-1;
        if(this.currentTab < 0) this.currentTab = 0;
        this.tabs[this.currentTab].show();
    }

    /**
     * Select the current tab by index
     * @param {number} index The tab index to select
     */
    setCurrentTab(index){
        if(index < 0 || index > this.tabs.length){console.error("Index Out Of Bounds In Set Current Tab"); return;}
        if(this.tabs.length == 0) return;

        this.currentTab = index;

        for(let i = 0; i < this.tabs.length; i++){
            if(i != index) this.tabs[i].hide();
            else this.tabs[i].show();
        }
    }

    /**
     * Show the tab bar and the currently selected tab
     */
    show(){
        this.isVisible = true;
        this.selectionList.show();
        for(let i = 0; i < this.tabs.length; i++){
            this.tabs[i].hide();
        }
        this.tabs[this.currentTab].show();
    }
    
    /**
     * Create a new tab bar instance for copying.
     * @returns {tabScrollBar} A copied tab bar.
     */
    createCopy(){
        return new tabScrollBar(this.bounds.copyDimensions(), this.selectionList.numElementsDisplayed);
    }

    /**
     * Copy this tab bar and rebuild its tabs with fresh tab buttons.
     * @returns {tabScrollBar} A copied tab bar instance.
     */
    copy(){
        const newTabBar = this.createCopy();
        this.copyCommonState(newTabBar);

        newTabBar.tabs = [];
        newTabBar.selectionList.elements = [];
        newTabBar.selectionList.scrollPosition = 0;
        newTabBar.selectionList.bounds = newTabBar.bounds.copyDimensions();
        newTabBar.selectionList.extendedBounds = newTabBar.bounds.copyDimensions();

        for (let tab of this.tabs) {
            newTabBar.addTab(tab.copy());
        }

        newTabBar.currentTab = this.currentTab;
        newTabBar.setCurrentTab(this.currentTab);
        return newTabBar;
    }
}