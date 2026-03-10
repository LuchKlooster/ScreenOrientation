import { createElement, ReactElement } from "react";

import { ScreenOrientationContainerProps } from "../typings/ScreenOrientationProps";
import { ScreenOrientationComponent } from "./components/ScreenOrientationComponent";

import "./ui/ScreenOrientation.css";

export function ScreenOrientation(props: ScreenOrientationContainerProps): ReactElement {
    return <ScreenOrientationComponent {...props} />;
}
