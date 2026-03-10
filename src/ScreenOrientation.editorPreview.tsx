import { createElement, ReactElement } from "react";
import { ScreenOrientationPreviewProps } from "../typings/ScreenOrientationProps";

export function preview({ content, requiredOrientation, rotateMessage, showRotateIcon }: ScreenOrientationPreviewProps): ReactElement {
    const Content = content.renderer;
    const orientationLabel = requiredOrientation === "portrait" ? "Portrait" : "Landscape";
    return (
        <div className="screen-orientation-widget">
            <div className="screen-orientation-preview-label">
                Screen Orientation — content shown in {orientationLabel}, wrong orientation shows:
            </div>
            <div className="screen-orientation-preview-rotate">
                {showRotateIcon && <span className="screen-orientation-preview-icon">&#x21BB;</span>}
                <span>{rotateMessage || "Please rotate your device"}</span>
            </div>
            <div className="screen-orientation-preview-content">
                <Content>
                    <div />
                </Content>
            </div>
        </div>
    );
}

export function getPreviewCss(): string {
    return `
.screen-orientation-preview-label {
    font-size: 11px;
    color: #666;
    margin-bottom: 4px;
}
.screen-orientation-preview-rotate {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 6px 10px;
    background: #fff8e1;
    border: 1px dashed #f9a825;
    border-radius: 4px;
    font-size: 12px;
    color: #555;
    margin-bottom: 6px;
}
.screen-orientation-preview-icon {
    font-size: 16px;
}
.screen-orientation-preview-content {
    border: 1px dashed #90caf9;
    border-radius: 4px;
    padding: 4px;
    min-height: 40px;
}
    `;
}
