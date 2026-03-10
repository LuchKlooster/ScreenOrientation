/**
 * This file was generated from ScreenOrientation.xml
 * WARNING: All changes made to this file will be overwritten
 * @author Mendix Widgets Framework Team
 */
import { ComponentType, CSSProperties, ReactNode } from "react";

export type RequiredOrientationEnum = "landscape" | "portrait";

export type ApplyToEnum = "all" | "smartphones" | "tablets";

export interface ScreenOrientationContainerProps {
    name: string;
    class: string;
    style?: CSSProperties;
    tabIndex?: number;
    content: ReactNode;
    requiredOrientation: RequiredOrientationEnum;
    applyTo: ApplyToEnum;
    phoneBreakpoint: number;
    rotateMessage: string;
    showRotateIcon: boolean;
}

export interface ScreenOrientationPreviewProps {
    /**
     * @deprecated Deprecated since version 9.18.0. Please use class property instead.
     */
    className: string;
    class: string;
    style: string;
    styleObject?: CSSProperties;
    readOnly: boolean;
    content: { widgetCount: number; renderer: ComponentType<{ children: ReactNode; caption?: string }> };
    requiredOrientation: RequiredOrientationEnum;
    applyTo: ApplyToEnum;
    phoneBreakpoint: number | null;
    rotateMessage: string;
    showRotateIcon: boolean;
}
