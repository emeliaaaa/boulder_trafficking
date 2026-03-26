const svg = d3.select("svg");
const width = 700;
const height = 500;

// NOW MAKING LAYERS

const worldLayer = svg.append("g");
// because I want it to transition from whole world to CO
const coloradoLayer = svg.append("g");

// step 2 now... adding boulder. and dots layer

const boulderLayer = svg.append("g");
const dotsLayer = svg.append("g");

// making a layer for the bars of counties

const countyBarLayer = svg.append("g");
countyBarLayer.style("opacity",0);

const countyLabelLayer = svg.append("g");
countyLabelLayer.style("opacity", 0);


// NOW BUILDING WORLD IN D3

worldLayer.append("image")
    .attr("href", "world_map.svg")
    .attr("x", 150)
    .attr("y", 120)
    .attr("width", 400)
    .attr("height", 220)
    

/* 
worldLayer.append("rect")
    .attr("x", 150)
    .attr("y", 120)
    .attr("width", 400)
    .attr("height", 220)
    .attr("fill", "#d9d9d9")
    .attr("stroke", "black");

worldLayer.append("text")
    .attr("x", width / 2)
    .attr("y", 90)
    .attr("text-anchor", "middle")
    .attr("font-size", 22)
    .text("World");
*/

// NOW BUILDING OUR COLORADO

coloradoLayer.append("polygon")
    .attr("points", "200, 145 500,155 495,340 205,330")
    .attr("fill", "lightgray")
    .attr("stroke", "lightgray")
    .attr("stroke-width", 1);

coloradoLayer.append("text")
    .attr("x", 350)
    .attr("y", 120)
    .attr("text-anchor", "middle")
    .attr("font-size", 22)
    .text("Colorado")
    .attr("font-family", "Courier New");

// for a transition.. hide colorado at the start

coloradoLayer.style("opacity", 0);

// STEP 2 now building bolder as a polygon.
// used chat to help me build this because i have no clue

boulderLayer.append("polygon")
    .attr("points", "245,185 275,188 272,220 243,217")
    .attr("fill", "crimson")
    .attr("stroke", "crimson")
    .attr("stroke-width", 1.5);

boulderLayer.append("text")
    .attr("x", 260)
    .attr("y", 176)
    .attr("text-anchor", "middle")
    .attr("font-size", 14)
    .attr("fill", "crimson")
    .text("Boulder")
    .attr("font-family", "Courier New")
    .attr("font-weight", "bold");

// hide boulder at first! 

boulderLayer.style("opacity", 0);

// REAL DOT DATA

const totalCases = 763;
const boulderCases = 34;

const cols = 43;
const xSpacing = 6;
const ySpacing = 9.3;

// trying to fit inside colorado
const startX = 200;
const startY = 145;
/*
const data = d3.range(totalCases).map((d, i) => ({
    id: i,
    isBoulder: i < boulderCases
}));

*/

const data = d3.range(totalCases).map((d, i) => {
  const col = i % cols;
  const row = Math.floor(i / cols);

  const gridX = startX + col * xSpacing;
  const gridY = startY + row * ySpacing;

  // define a block INSIDE the grid as Boulder
  const isBoulder =
    col >= 10 && col <= 15 &&
    row >= 5 && row <= 9;

  return {
    id: i,
    isBoulder: isBoulder,
    gridX: gridX,
    gridY: gridY
  };
});



/*
const cols = 43;
const spacing = 9.3;
const startX = 189;
const startY = 140;
*/

// using AI to plot boulder bc i have no idea where to put it..
const boulderCols = 6;
const boulderXStart = 248;
const boulderYStart = 188;
const boulderXSpacing = 5;
const boulderYSpacing = 5;

let boulderIndex = 0;

data.forEach(d => {
  if (d.isBoulder) {
    d.boulderX = boulderXStart + (boulderIndex % boulderCols) * boulderXSpacing;
    d.boulderY = boulderYStart + Math.floor(boulderIndex / boulderCols) * boulderYSpacing;
    boulderIndex++;
  } else {
    d.boulderX = d.gridX;
    d.boulderY = d.gridY;
  }
});

let boulderBarIndex = 0;

data.forEach(d => {
  if (d.isBoulder && boulderBarIndex < 15) {
    d.boulderBarX = 220 + boulderBarIndex * 12;
    d.boulderBarY = 140 + 2 * 45;   // row 2 = Boulder
    boulderBarIndex++;
  } else {
    d.boulderBarX = d.gridX;
    d.boulderBarY = d.gridY;
  }
});
// so there aren't leftover dots when it just transitions
// to the 16 dots of 2023
let boulder2023Index = 0;

data.forEach(d => {
  if (d.isBoulder && boulder2023Index < 15) {
    d.isBoulder2023 = true;
    d.boulderBarX = 220 + boulder2023Index * 12;
    d.boulderBarY = 140 + 2 * 45;
    boulder2023Index++;
  } else {
    d.isBoulder2023 = false;
    d.boulderBarX = d.gridX;
    d.boulderBarY = d.gridY;
  }
});

// NOW MAKING BAR CHART

const county2023 = [
  { county: "Adams", count: 26 },
  { county: "Denver", count: 18 },
  { county: "Boulder", count: 15 },
  { county: "El Paso", count: 12 },
  { county: "Larimer", count: 7 }
];

const spawnedCountyDots = [];

county2023.forEach((group, rowIndex) => {
  if (group.county !== "Boulder") {
    for (let j = 0; j < group.count; j++) {
      spawnedCountyDots.push({
        county: group.county,
        row: rowIndex,
        startX: 220,                 // near y-axis
        startY: 140 + rowIndex * 45,
        endX: 220 + j * 12,
        endY: 140 + rowIndex * 45
      });
    }
  }
});

countyLabelLayer.selectAll("text")
  .data(county2023)
  .enter()
  .append("text")
  .attr("x", 120)
  .attr("y", (d, i) => 145 + i * 45)
  .attr("font-size", 14)
  // so that boulder is crimson with the text for the line chart.
  .attr("fill", d => d.county === "Boulder" ? "crimson" : "#444")
  .attr("font-weight", d => d.county === "Boulder" ? "bold" : "normal")
  // .text(d => `${d.county} (${d.count})`);
  .text(d => d.county)

  // so that i can have the count labels on the right of the dot plot
countyLabelLayer.selectAll(".county-label")
  .data(county2023)
  .enter()
  .append("text")
  .attr("class", "county-label")
  .attr("x", 550)
  .attr("y", (d, i) => 145 + i * 45)
  .attr("font-size", 14)
  .attr("fill", d => d.county === "Boulder" ? "crimson" : "#444")
  .attr("font-weight", d => d.county === "Boulder" ? "bold" : "normal")
  .text(d => d.count)
  .attr("font-family", "Courier New");

countyBarLayer.selectAll("circle")
  .data(spawnedCountyDots)
  .enter()
  .append("circle")
  .attr("cx", d => d.startX)
  .attr("cy", d => d.startY)
  .attr("r", 0)
  .attr("fill", "crimson")
  .style("opacity", 0);



/*
const data = d3.range(50).map((d, i) => ({
    id: i,
    isBoulder: i < 10
}));
*/



dotsLayer.selectAll("circle")
  .data(data)
  .enter()
  .append("circle")
  .attr("cx", d => d.gridX)
  .attr("cy", d => d.gridY)
  .attr("r", 2.5)
  .attr("fill", "#bdbdbd")
  .style("opacity", 0);

// TIME FOR STEP FUNCTIONS!!!

function showWorld() {
    worldLayer
        .interrupt()
        .attr("transform", "translate(0,0) scale(1)")
        .transition()
        .duration(600)
        .style("opacity", 1);
        


    coloradoLayer
        .interrupt()
        .style("opacity", 0)
        .attr("transform", "translate(0,0)");

    boulderLayer
        .transition()
        .duration(400)
        .style("opacity", 0);

    dotsLayer.selectAll("circle")
        .transition()
        .duration(400)
        .style("opacity", 0);

    countyLabelLayer
        .interrupt()
        .transition()
        .duration(300)
        .style("opacity", 0);

    countyBarLayer
        .interrupt()
        .transition()
        .duration(300)
        .style("opacity", 0);

    countyBarLayer.selectAll("circle")
        .attr("cx", d => d.startX)
        .attr("cy", d => d.startY)
        .attr("r", 0)
        .style("opacity", 0);
}

function showColorado() {
    worldLayer
        .interrupt()
        .transition()
        .duration(900)
        .attr("transform", "translate(-170,-110) scale(2.2)")
        .style("opacity", 0);

    coloradoLayer
        .interrupt()
        .attr("transform", "translate(0,0) scale(0.85)")
        .style("opacity", 0)
        .transition()
        .duration(900)
        .attr("transform", "translate(0,0) scale(1)")
        .style("opacity", 1);

    boulderLayer
        .transition()
        .duration(400)
        .style("opacity", 0);

    dotsLayer.selectAll("circle")
        .transition()
        .duration(400)
        .style("opacity", 0);
        
    countyLabelLayer
        .interrupt()
        .transition()
        .duration(300)
        .style("opacity", 0);

    countyBarLayer
        .interrupt()
        .transition()
        .duration(300)
        .style("opacity", 0);

    countyBarLayer.selectAll("circle")
        .attr("cx", d => d.startX)
        .attr("cy", d => d.startY)
        .attr("r", 0)
        .style("opacity", 0);
}

// adding in Boulder highlight step function

function showBoulderHighlight() {
    worldLayer.transition().duration(600).style("opacity",0);

    coloradoLayer
        .style("opacity", 1)
        .attr("transform", "translate(0,0)");

    boulderLayer
        .transition()
        .duration(700)
        .style("opacity", 1)

    dotsLayer.selectAll("circle")
        .transition()
        .duration(400)
        .style("opacity",0);

    countyLabelLayer
        .interrupt()
        .transition()
        .duration(300)
        .style("opacity", 0);

    countyBarLayer
        .interrupt()
        .transition()
        .duration(300)
        .style("opacity", 0);

    countyBarLayer.selectAll("circle")
        .attr("cx", d => d.startX)
        .attr("cy", d => d.startY)
        .attr("r", 0)
        .style("opacity", 0);
}


// now to show the dots..

function showDots() {
    worldLayer
        .interrupt()
        .transition()
        .duration(500)
        .style("opacity", 0);

    coloradoLayer
        .interrupt()
        .transition()
        .duration(500)
        .style("opacity", 0);

    boulderLayer
        .interrupt()
        .transition()
        .duration(400)
        .style("opacity", 0);

    dotsLayer.selectAll("circle")
        .interrupt()
        .transition()
        .duration(800)
        .attr("cx", d => d.gridX)
        .attr("cy", d => d.gridY)
        .attr("fill", "#bdbdbd")
        .style("opacity", 1);

    countyLabelLayer
        .interrupt()
        .transition()
        .duration(300)
        .style("opacity", 0);

    countyBarLayer
        .interrupt()
        .transition()
        .duration(300)
        .style("opacity", 0);

    countyBarLayer.selectAll("circle")
        .attr("cx", d => d.startX)
        .attr("cy", d => d.startY)
        .attr("r", 0)
        .style("opacity", 0);
    }

function showBoulderDots() {
  worldLayer
    .interrupt()
    .transition()
    .duration(500)
    .style("opacity", 0);

  coloradoLayer
    .interrupt()
    .transition()
    .duration(500)
    .style("opacity", 0);

  boulderLayer
    .interrupt()
    .transition()
    .duration(400)
    .style("opacity", 0);

  dotsLayer.selectAll("circle")
    .interrupt()
    .transition()
    .duration(800)
    .attr("cx", d => d.gridX)
    .attr("cy", d => d.gridY)
    .attr("fill", d => d.isBoulder ? "crimson" : "#bdbdbd")
    .style("opacity", 1);

    countyLabelLayer
    .interrupt()
    .transition()
    .duration(300)
    .style("opacity", 0);

    countyBarLayer
    .interrupt()
    .transition()
    .duration(300)
    .style("opacity", 0);

    countyBarLayer.selectAll("circle")
    .attr("cx", d => d.startX)
    .attr("cy", d => d.startY)
    .attr("r", 0)
    .style("opacity", 0);
}

// showing the other county bars from the barchart 

function showCountyBars2023() {
  worldLayer
    .interrupt()
    .transition()
    .duration(400)
    .style("opacity", 0);

  coloradoLayer
    .interrupt()
    .transition()
    .duration(400)
    .style("opacity", 0);

  boulderLayer
    .interrupt()
    .transition()
    .duration(400)
    .style("opacity", 0);

  countyLabelLayer
    .interrupt()
    .transition()
    .duration(1000)
    .style("opacity", 1);

  countyBarLayer
    .interrupt()
    .transition()
    .duration(200)
    .style("opacity", 1);

  // move only Boulder's existing dots
  dotsLayer.selectAll("circle")
    .interrupt()
    .transition()
    .duration(1000)
    .attr("cx", d => d.isBoulder2023 ? d.boulderBarX : d.gridX)
    .attr("cy", d => d.isBoulder2023 ? d.boulderBarY : d.gridY)
    .attr("fill", d => d.isBoulder2023 ? "crimson" : "#bdbdbd")
    .style("opacity", d => d.isBoulder2023 ? 1 : 0);

  // spawn the other county dots outward
  countyBarLayer.selectAll("circle")
    .interrupt()
    .transition()
    .duration(2000)
    .attr("cx", d => d.endX)
    .attr("cy", d => d.endY)
    .attr("r", 2.5)
    .attr("fill", "#bdbdbd")
    .style("opacity", 1);
}


// UPDATE FUNCTION!!

function update(step) {
    if (step === 0) showWorld();
    if (step === 1) showColorado();
    if (step === 2) showBoulderHighlight();
    if (step === 3) showDots();
    if (step === 4) showBoulderDots();
    if (step === 5) showCountyBars2023();


}

// start at step 0

update(0);

// SCROLL LISTENER

// querySelectorAll method is used to select all HTML elements in a doc
// that match a specified css selector
const steps = document.querySelectorAll(".step");

window.addEventListener("scroll", () => {
  steps.forEach((step) => {
    const rect = step.getBoundingClientRect();
    const stepNum = +step.dataset.step;

    // && = and
    if (
      rect.top < window.innerHeight * 0.5 &&
      rect.bottom > window.innerHeight * 0.5
    ) {
      update(stepNum);
    }
  });
});
    


/*
const svg = d3.select("svg");

// replacing old just const data = d3.range(50); with...
const data = d3.range(50).map((d, i) => ({
    id: i,
    isBoulder: i < 10, // first 10 are boulder (fake for now)
    // now, another "label"
    isBoulder2023: i < 5
}));

// so would look like -> id: 0, (index), isBoulder: true }
// { id: 10, isBoulder: false } (because i= 10 is technically the 11th)



const circles = 
    svg.selectAll("circle")
        .data(data)
       
        .enter()
        .append("circle")
     
            .attr("cx", (d, i) => 50 + (i % 10) * 40)
            .attr("cy", (d, i) => 50 + Math.floor(i / 10) * 40)
            .attr("r", 10)
            // instead of .attr("fill","steelblue");...

            // making a function for d, where if d.isBoulder
            // ? is the TERNARY OPERATOR
            // so ? = if/else. so if d.isBoulder ? = make orange
            // : is the else part like.. else { return "steelblue"; }
            .attr("fill", d => d.isBoulder ? "orange" : "steelblue");
             


function showGrid() {
    circles
        .transition()
        .duration(800)
        .attr("cx", (d, i) => 50 + (i % 10) * 40)
        .attr("cy", (d, i) => 50 + Math.floor(i / 10) * 40)
        .attr("opacity", 1)
        .attr("fill", d => d.isBoulder ? "orange" : "steelblue");
    

}            

function highlightBoulder() {
    circles
        .transition()
        .duration(800)
        .attr("fill", d => d.isBoulder ? "orange" : "steelblue")
        .attr("opacity", d => d.isBoulder ? 1 : 0.3);
}

/*
function showLine() {
    circles
        .transition()
        .duration(800)
        .attr("cx", (d, i) => 10 + i * 3)
        .attr("cy", 200)
        .attr("opacity", 1)
        .attr("fill", d => d.isBoulder ? "orange" : "steelblue");
        
}

*/

/*

function moveBoulderToBar() {
    circles
        .transition()
        .duration(1000)
        .attr("cx", (d, i) => {
            if (d.isBoulder) {
                // instead of using return 10 + i * 3; use
                // starting at 50 and... spreading the data out by * 20, horizontally
                // based on its id. 
                return 50 + d.id * 20;
            }
            // stay where it isss bc cx in OG grid is same coords
            return 50 + (i % 10) * 40;
        })
        // if not bard of boulder stay where they og were
        .attr("cy", (d,i) => d.isBoulder ? 200 : 50 + Math.floor(i / 10) * 40)
        .attr("opacity", d => d.isBoulder ? 1 : 0 )
        .attr("fill", d => d.isBoulder ? "orange" : "steelblue")
    
    }

function moveBoulder2023ToBar() {
    circles
        .transition()
        .duration(1000)
        .attr("cx", (d, i) => {
            if (d.isBoulder2023) {
                return 50 + d.id * 20;
            }
            return 50 + (i % 10) * 40;
        })
        .attr("cy", (d, i) => d.isBoulder2023 ? 200 : 50 + Math.floor(i / 10) * 40)
        .attr("opacity", d => d.isBoulder2023 ? 1 : 0)
        .attr("fill", d => d.isBoulder2023 ? "orange" : "steelblue");
}
// use d when you care about what the dot reps
// i when you care about where the dot should be

function update(step) {
    if (step === 0) {
        showGrid();
    }
    if (step === 1) {
        highlightBoulder();
    }
    if (step === 2) {
        moveBoulderToBar();
    }
    if (step === 3) {
        moveBoulder2023ToBar();
    }                                       
}

// .step for the class, finds it in the html

const steps = document.querySelectorAll(".step");

// now listens for scrolling (event listener)

window.addEventListener("scroll", () => {
    // forEach goes one by one
    // steps becomes a new variable i create, for all steps
    steps.forEach((step) => {
        // where is this step on the screen?
        
        // this (getBoundingClient) asks, where is this element rn on the screen
        // and then the browser returns an object like
        // rect = { top: __, bottom: ___, left: ___, right ___.. w, h}
        // these are relative to the VIEWPORT not the whole page

        // rect.top = distance from the top of the screen (from the top of the element).
        // rect.bottom = distance from the top of the screen (from the bottom of the element)

        // as an element gets closer to the screen, it becomes closer to 0

        // if an element is ABOVE the screen...
        // rect.top = -200, because it is 200 PX ABOVE THE SCEEN
        // bottom might be still visible.. so rect.bottom could be 100. but
        // the top / cut off of the screen is 0px
        const rect = step.getBoundingClientRect();
        //

        // so this grabs the number from my html..
        // because i have .datastep
        // the plus needs to be.. 
        const stepNumber = +step.dataset.step;


        if (
            // window.innerHeight * 0.5 = middle of the screen
            // so = top element is ABOVE the middle
            rect.top < window.innerHeight * 0.5 &&
            // bottom element is below the middle
            rect.bottom > window.innerHeight * 0.5

        ) {
            update(stepNumber);
            // tldr if the scoll section is currently in focus, run the viz for said step
        }
    });
});

            /*
            document.getElementById("grid-btn").addEventListener("click", showGrid);
            document.getElementById("line-btn").addEventListener("click", showLine);
            document.getElementById("boulder-btn").addEventListener("click", highlightBoulder);
            document.getElementById("bar-btn").addEventListener("click", moveBoulderToBar);
            document.getElementById("boulder2023-btn").addEventListener("click", moveBoulder2023ToBar);
            */

