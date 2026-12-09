import { createGlobalStyle } from "styled-components";

export default createGlobalStyle`
    /* base: box model, app-like body (fixed, no page bounce), form controls */

    * {
        box-sizing: border-box;
        -webkit-tap-highlight-color: transparent;
        -webkit-touch-callout: none;
    }

    html {
        width: 100%;
        height: 100%;
        font-family: ${({ theme }) => theme.family.primary};
        -webkit-text-size-adjust: 100%;
        text-size-adjust: 100%;
    }

    body {
        -moz-osx-font-smoothing: grayscale;
        margin: 0;
        padding: 0;
        position: fixed;
        width: 100%;
        max-width: 100%;
        height: 100%;
        max-height: 100%;
        transform: translateZ(0);
        text-rendering: optimizeLegibility;
        overflow: hidden;
        touch-action: manipulation;
        -webkit-user-drag: none;
        word-wrap: break-word;
        overscroll-behavior-y: none;
    }

    img {
        max-width: 100%;
    }

    label,
    input,
    select,
    textarea {
        font-family: inherit;
        line-height: normal;
    }

    textarea {
        overflow: auto;
        height: auto;
        font: inherit;
        color: inherit;
    }

    form,
    input,
    optgroup,
    select {
        margin: 0;
        font: inherit;
        color: inherit;
    }

    a,
    button,
    input,
    textarea {
        touch-action: manipulation;
    }

    a {
        background-color: transparent;
    }

    button {
        padding: 0;
        border: 0;
        border-radius: 0;
        font-family: inherit;
        font-style: inherit;
        font-variant: inherit;
        line-height: 1;
        text-transform: none;
        cursor: pointer;
        -webkit-appearance: button;
    }

    a[disabled],
    button[disabled],
    input[disabled] {
        cursor: default;
    }

    button::-moz-focus-inner,
    input::-moz-focus-inner {
        padding: 0;
        border: 0;
    }

    input[type="number"]::-webkit-inner-spin-button,
    input[type="number"]::-webkit-outer-spin-button {
        height: auto;
    }

    input[type="search"]::-webkit-search-cancel-button,
    input[type="search"]::-webkit-search-decoration {
        -webkit-appearance: none;
    }

    td,
    th {
        padding: 0;
    }

    /* reset */

    html,
    body,
    div,
    span,
    applet,
    object,
    iframe,
    h1,
    h2,
    h3,
    h4,
    h5,
    h6,
    p,
    blockquote,
    pre,
    a,
    abbr,
    acronym,
    address,
    big,
    cite,
    code,
    del,
    dfn,
    em,
    img,
    ins,
    kbd,
    q,
    s,
    samp,
    small,
    strike,
    strong,
    sub,
    sup,
    tt,
    var,
    b,
    u,
    i,
    center,
    dl,
    dt,
    dd,
    ol,
    ul,
    li,
    fieldset,
    form,
    label,
    legend,
    table,
    caption,
    tbody,
    tfoot,
    thead,
    tr,
    th,
    td,
    article,
    aside,
    canvas,
    details,
    embed,
    figure,
    figcaption,
    footer,
    header,
    hgroup,
    menu,
    nav,
    output,
    ruby,
    section,
    summary,
    time,
    mark,
    audio,
    video {
        margin: 0;
        padding: 0;
        border: 0;
        font-size: 100%;
        font: inherit;
        vertical-align: baseline;
    }

    /* HTML5 display-role reset for older browsers */
    article,
    aside,
    details,
    figcaption,
    figure,
    footer,
    header,
    hgroup,
    menu,
    nav,
    section {
        display: block;
    }

    body {
        line-height: 1.35;
        -webkit-font-smoothing: antialiased;
    }

    ol,
    ul {
        list-style: none;
    }

    blockquote,
    q {
        quotes: none;
    }

    blockquote:before,
    blockquote:after,
    q:before,
    q:after {
        content: "";
        content: none;
    }

    table {
        border-collapse: collapse;
        border-spacing: 0;
    }
    
    /* main */

    html,
    body,
    #root {
        height: 100%;
    }

    body {
        font-family: -apple-system, BlinkMacSystemFont, Roboto, "Segoe UI", "Fira Sans", Avenir, "Helvetica Neue",
            "Lucida Grande", sans-serif;
        background-color: ${({ theme }) => theme.colors.layout.darker};
    }

    /* scrollbar */

    html,
    body {
        scrollbar-color: rgba(0, 0, 0, 0.3) transparent;
    }

    /* fonts */

    body,
    input,
    button,
    textarea {
        font-family: ${({ theme }) => theme.family.primary};
        font-size: ${({ theme }) => theme.size.normal};
        font-weight: ${({ theme }) => theme.weight.regular};
        text-align: left;
        color: ${({ theme }) => theme.colors.text.lightest};
    }

    a {
        text-decoration: none;
        color: inherit;
        transition: color 0.2s;
        cursor: pointer;
    }

    strong {
        font-weight: ${({ theme }) => theme.weight.semiBold};
    }

    /* animations */

    @keyframes fadeIn {
        0% {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }

    @keyframes fadeOut {
        0% {
            opacity: 1;
        }
        to {
            opacity: 0;
        }
    }

    @keyframes loadingImage {
        0% {
            background-position: 0% 0;
        }
        50% {
            background-position: 100% 0;
        }
        100% {
            background-position: 0% 0;
        }
    }
`;
