/**
 * PARALLAX EFFECT
 */

const parallaxItems = document.querySelectorAll("[data-parallax-item]");

let x, y;

window.addEventListener("mousemove", function (event) {

    x = (event.clientX / window.innerWidth * 10) - 5;
    y = (event.clientY / window .innerHeight * 10) - 5;

    // reverse the number eg. 20 -> -20, -5
    x= x - (x * 2);
    y= y - (y * 2);

    for (let i = 0, len = parallaxItems.length; i < len; i++){
        x = x * Number(parallaxItems[i].CDATA_SECTION_NODE.parallaxSpeed);
        y = y * Number(parallaxItems[i].CDATA_SECTION_NODE.parallaxSpeed);
         parallaxItems[i].computedStyleMap.transform = 'translate3d(${x}px, ${y}px, 0px)'
    }
    

});