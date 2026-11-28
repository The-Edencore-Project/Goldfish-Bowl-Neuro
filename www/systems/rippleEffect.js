class RippleEffect {
    static spawnRipple(containerX, containerY) {
        const rippleLayer = document.getElementById("rippleLayer");
        if (!rippleLayer) return;

        const ripple = document.createElement("div");
        ripple.style.width = "40px";
        ripple.style.height = "40px";
        ripple.style.borderRadius = "50%";
        ripple.style.border = "2px solid white";
        ripple.style.position = "absolute";
        ripple.style.left = (containerX - 20) + "px";
        ripple.style.top = (containerY - 20) + "px";
        ripple.style.animation = "rippleAnim 1.2s ease-out forwards";
        rippleLayer.appendChild(ripple);

        setTimeout(() => ripple.remove(), 1300);
    }

    static spawnCenterRipple() {
        const bowl = document.getElementById("bowlContainer");
        if (!bowl) return;
        const rect = bowl.getBoundingClientRect();
        // Ripple originates near the fish (center-ish of bowl)
        RippleEffect.spawnRipple(rect.width * 0.5, rect.height * 0.5);
    }
}