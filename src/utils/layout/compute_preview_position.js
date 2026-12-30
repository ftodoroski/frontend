const computePreviewPosition = (anchorRect) => {
    const { pageX, pageY, width, height } = anchorRect;

    // Viewport measurements
    const viewportWidth = document.documentElement.clientWidth;
    const marginBoundaryFactor = 0.06;

    const edgeLimits = {
        left: viewportWidth * marginBoundaryFactor,
        right: viewportWidth * (1 - marginBoundaryFactor),
    };

    // Program geometry
    const program = {
        width,
        height,
        top: pageY,
        left: pageX,
        right: pageX + width,
    };

    // Modal layout constants
    const verticalLiftFactor = 0.89;
    const horizontalCenteringDivisor = 4.45;
    const modalScaleFactor = 1.45;
    const modalWidthEstimate = program.width * modalScaleFactor;

    // Vertical positioning (keep at least 1rem below top edge)
    const rawTop = program.top - program.height * verticalLiftFactor;
    const top = Math.max(16, rawTop);

    // Horizontal positioning
    let left;
    let alignment = 'center';
    const isNearLeftEdge = program.left <= edgeLimits.left;
    const isNearRightEdge = program.right >= edgeLimits.right;

    if (isNearLeftEdge) {
        left = program.left;
        alignment = 'left';
    } else if (isNearRightEdge) {
        left = program.right - modalWidthEstimate;
        alignment = 'right';
    } else {
        left = program.left - program.width / horizontalCenteringDivisor;
    }

    // Final safety clamp so modal never clips past viewport edges
    const minLeft = 16;
    const maxLeft = Math.max(minLeft, viewportWidth - modalWidthEstimate - 16);
    left = Math.min(Math.max(left, minLeft), maxLeft);

    return { top, left, alignment };
};

export default computePreviewPosition;
