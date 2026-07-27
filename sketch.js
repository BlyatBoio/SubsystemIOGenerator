let mouseScrolled = 0;

function setup() {
  createCanvas(windowWidth, windowHeight);
  initializeUI();
}

function draw() {
  background(20);
  
  // update UI elements
  mouseBounds.setPosition(mouseX, mouseY);
  element.updateAllElements();

  if(!mouseIsPressed) buttonHasBeenPressed = false;

  // esc key functionality
  if(keyIsDown(27)){
    addMotorMenu.hide();
    addConstantMenu.hide();
  }

  mouseScrolled = 0;

  // version tag
  textSize(20);
  text("V1.2", width - 45, height - 35);
}

function mouseWheel(event){
  mouseScrolled += event.delta;
}