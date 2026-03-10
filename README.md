# Screen Orientation Widget

A Mendix pluggable widget that shows content only when the device is in a specific screen orientation. 
When the device is in the wrong orientation, it shows an animated rotate prompt instead.

Typical use case: wrap a chart or data-heavy layout that only works well in landscape, so smartphone users are guided to rotate their device.

---

## Features

- Supports both **landscape** and **portrait** as the required orientation
- Configurable per **device type**: all devices, smartphones only, or tablets only
- Animated **rotate icon** with customizable message
- Uses the `Screen Orientation API` with `window.matchMedia` fallback (covers iOS Safari)
- **No dependencies** beyond React — no extra npm packages needed
- Works fully offline (PWA-compatible, `offlineCapable="true"`)

---

## Installation

1. Download the `.mpk` file from the Marketplace.
2. In Studio Pro, go to **App > Import module package…** and select the downloaded file.
3. The widget `Screen Orientation` is now available in the widget toolbox under **Display**.

---

## Usage

1. Open a page in Studio Pro.
2. Find **Screen Orientation** in the toolbox under **Display**.
3. Drag it onto the page.
4. Drop your chart (or any widget) into the **Content** drop zone.
5. Configure the properties below.

---

## Properties

### Content

| Property | Type     | Required | Description                                      |
|----------|----------|----------|--------------------------------------------------|
| Content  | Widgets  | Yes      | Shown when the device is in the required orientation |

### Orientation

| Property             | Type        | Default   | Description                                             |
|----------------------|-------------|-----------|---------------------------------------------------------|
| Required orientation | Enumeration | Landscape | The orientation that shows the content. Choose **Landscape** or **Portrait**. |

### Device

| Property         | Type        | Default           | Description                                                                                                        |
|------------------|-------------|-------------------|--------------------------------------------------------------------------------------------------------------------|
| Apply to         | Enumeration | Smartphones only  | Which device types trigger the orientation check. Devices not matched always show the content without restriction. |
| Phone breakpoint | Integer     | 600               | Screens whose shortest side is **less than** this value in CSS pixels are classified as smartphones. Adjust if needed for your device fleet. |

**Apply to options:**

| Option            | Behaviour                                                          |
|-------------------|--------------------------------------------------------------------|
| All devices       | Orientation check active on every device                          |
| Smartphones only  | Only phones (min dimension < breakpoint) show the rotate prompt   |
| Tablets only      | Only tablets (min dimension ≥ breakpoint) show the rotate prompt  |

### Rotate message

| Property        | Type    | Default                      | Description                                             |
|-----------------|---------|------------------------------|---------------------------------------------------------|
| Message         | String  | "Please rotate your device"  | Text displayed when the device is in the wrong orientation |
| Show rotate icon | Boolean | true                        | Show an animated phone-rotation icon above the message  |

---

## How orientation detection works

The widget uses two complementary browser APIs, with automatic fallback:

1. **`screen.orientation.type`** (primary) — returns `"portrait-primary"`, `"portrait-secondary"`, `"landscape-primary"`, or `"landscape-secondary"`. Supported in all modern Android browsers and desktop browsers.
2. **`window.matchMedia("(orientation: portrait)")`** (fallback) — CSS media query API, supported everywhere including iOS Safari.

Both APIs fire events when the device rotates, so the UI updates immediately without a page reload.

### Device classification

The widget uses `Math.min(screen.width, screen.height)` — the shortest screen dimension in CSS pixels — to distinguish phones from tablets. This is independent of the current orientation.

- `min dimension < phoneBreakpoint` → **smartphone**
- `min dimension ≥ phoneBreakpoint` → **tablet**

`screen.width` and `screen.height` are already expressed in CSS pixels (physical pixels divided by `devicePixelRatio`), so the values match what you see in browser developer tools.

**Typical values:**

| Device                  | Min dimension (CSS px) |
|-------------------------|------------------------|
| iPhone 15 Pro           | 393                    |
| iPhone SE               | 375                    |
| Samsung Galaxy S24      | 360                    |
| iPad Mini               | 744                    |
| iPad Air / Pro          | 820 – 1024             |
| Surface Pro             | 912                    |

The default breakpoint of **600 px** safely separates all common phones from all common tablets.

---

## Styling

The widget adds the following CSS classes you can override in your theme:

| Class                        | Element                                      |
|------------------------------|----------------------------------------------|
| `screen-orientation-widget`  | Outer wrapper (always present)               |
| `screen-orientation-rotate`  | Wrapper shown in the wrong orientation       |
| `screen-orientation-icon`    | SVG icon container (animated)                |
| `screen-orientation-message` | `<p>` tag containing the rotate message      |

### Example: custom colour

```css
.screen-orientation-rotate {
    background-color: #f5f5f5;
    color: #333;
}

.screen-orientation-icon {
    color: #0078d4;
    opacity: 1;
}
```

### Disable the animation

```css
.screen-orientation-icon {
    animation: none;
    transform: rotate(-90deg); /* fixed tilted position */
}
```

---

## Browser support

| Browser              | Supported |
|----------------------|-----------|
| Chrome (Android)     | ✅        |
| Samsung Internet     | ✅        |
| Safari (iOS 16+)     | ✅        |
| Safari (iOS < 16)    | ✅ (matchMedia fallback) |
| Firefox              | ✅        |
| Edge                 | ✅        |
| Desktop browsers     | ✅ (orientation check will rarely trigger) |

---

## License

Apache-2.0


