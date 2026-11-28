class RippleEffect {
    static spawnRipple(containerX, containerY) {
        const rippleLayer = document.getElementById("rippleLayer");
        const ripple = document.createElement("div");
        ripple.style.width = "40px";
        ripple.style.height = "40px";
        ripple.style.borderRadius = "50%";
        ripple.style.border = "2px solid white";
        ripple.style.position = "absolute";
        ripple.style.left = containerX + "px";
        ripple.style.top = containerY + "px";
        ripple.style.animation = "rippleAnim 1.2s ease‑out forwards";
        rippleLayer.appendChild(ripple);
        setTimeout(()=>ripple.remove(),1200);
    }
}
