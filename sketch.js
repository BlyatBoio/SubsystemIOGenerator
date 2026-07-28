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

	mouseScrolled = 0;

	// version tag
	textSize(20);
	text("V1.2", width - 45, height - 35);
}

function windowResized() {
    // remove current bindings from screen menu
    screenMenu.elements = [];
    for (let e of element.allElements) {
        if (e != screenMenu) {
            for (let i = 0; i < e.boundElements.length; i++) {
                if (e.boundElements[i] == screenMenu) e.boundElements.splice(i, 1);
            }
        }
    }

    // ensure screen menu is sized to the previous frame's window size
    screenMenu.bounds.setSize(width, height);

    // rebind all elements
    for (let e of element.allElements) {
        if (e != screenMenu) screenMenu.addElement(e);
    }

    // update window size
    resizeCanvas(windowWidth, windowHeight);
    screenMenu.bounds.setSize(width, height);

    // fix for constants being reset to their original spots
    for (let e of element.allElements) {
        if (e instanceof scrollingList) e.updateElementBounds();
    }
}

function mouseWheel(event){
	mouseScrolled += event.delta;
}