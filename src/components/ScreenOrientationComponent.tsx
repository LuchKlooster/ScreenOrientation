import { createElement, ReactElement, useEffect, useState } from "react";
import { ScreenOrientationContainerProps } from "../../typings/ScreenOrientationProps";

function useIsPortrait(): boolean {
    const getIsPortrait = (): boolean => {
        if (screen.orientation) {
            return screen.orientation.type.startsWith("portrait");
        }
        return window.matchMedia("(orientation: portrait)").matches;
    };

    const [isPortrait, setIsPortrait] = useState(getIsPortrait);

    useEffect(() => {
        const handler = () => setIsPortrait(getIsPortrait());

        screen.orientation?.addEventListener("change", handler);
        const mql = window.matchMedia("(orientation: portrait)");
        mql.addEventListener("change", handler);

        return () => {
            screen.orientation?.removeEventListener("change", handler);
            mql.removeEventListener("change", handler);
        };
    }, []);

    return isPortrait;
}

function useIsPhone(breakpoint: number): boolean {
    return Math.min(screen.width, screen.height) < breakpoint;
}

export function ScreenOrientationComponent({
    content,
    requiredOrientation,
    applyTo,
    phoneBreakpoint,
    rotateMessage,
    showRotateIcon,
    class: className,
    style
}: ScreenOrientationContainerProps): ReactElement {
    const isPortrait = useIsPortrait();
    const isPhone = useIsPhone(phoneBreakpoint);

    const orientationCheckApplies =
        applyTo === "all" ||
        (applyTo === "smartphones" && isPhone) ||
        (applyTo === "tablets" && !isPhone);

    const isWrongOrientation =
        (requiredOrientation === "landscape" && isPortrait) ||
        (requiredOrientation === "portrait" && !isPortrait);

    if (orientationCheckApplies && isWrongOrientation) {
        return (
            <div className={`screen-orientation-widget screen-orientation-rotate ${className}`} style={style}>
                {showRotateIcon && (
                    <div className="screen-orientation-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M16.48 2.52c3.27 1.55 5.61 4.72 5.97 8.48H24C23.56 5.29 20.5 1.35 16.37.5l.11 2.02zM7.59.5C3.45 1.35.39 5.29.03 11H2c.36-3.76 2.7-6.93 5.97-8.48L7.59.5zM12 22c-2.76 0-5-2.24-5-5V7c0-2.76 2.24-5 5-5s5 2.24 5 5v10c0 2.76-2.24 5-5 5zm0-24C6.48 0 2 4.48 2 10v4c0 5.52 4.48 10 10 10s10-4.48 10-10v-4C22 4.48 17.52 0 12 0z"/>
                        </svg>
                    </div>
                )}
                <p className="screen-orientation-message">{rotateMessage}</p>
            </div>
        );
    }

    return (
        <div className={`screen-orientation-widget ${className}`} style={style}>
            {content}
        </div>
    );
}
