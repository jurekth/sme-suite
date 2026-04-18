import type { ComponentVariant, PropField } from "./types";

export const COMPONENT_PROP_SCHEMAS: Partial<Record<ComponentVariant, PropField[]>> = {
    button: [
        { key: 'label', label: 'Label', type: 'text', placeholder: 'Button text...' },
        {
            key: 'variant',
            label: 'Variant',
            type: 'button-group',
            options: [
                { value: 'primary', label: 'Primary' },
                { value: 'secondary', label: 'Secondary' },
                { value: 'outline', label: 'Outline' },
                { value: 'ghost', label: 'Ghost' },
            ]
        },
        {
            key: 'size',
            label: 'Size',
            type: 'button-group',
            options: [
                { value: 'sm', label: 'S' },
                { value: 'md', label: 'M' },
                { value: 'lg', label: 'L' },
            ]
        },
        { key: 'disabled', label: 'Disabled', type: 'boolean', description: 'Make button non-interactive' },
    ],

    badge: [
        { key: 'label', label: 'Label', type: 'text', placeholder: 'Badge text...' },
        {
            key: 'variant',
            label: 'Variant',
            type: 'button-group',
            options: [
                { value: 'primary', label: 'Primary' },
                { value: 'secondary', label: 'Secondary' },
                { value: 'accent', label: 'Accent' },
                { value: 'outline', label: 'Outline' },
            ]
        },
        {
            key: 'size',
            label: 'Size',
            type: 'button-group',
            options: [
                { value: 'sm', label: 'S' },
                { value: 'md', label: 'M' },
                { value: 'lg', label: 'L' },
            ]
        },
    ],

    link: [
        { key: 'label', label: 'Label', type: 'text', placeholder: 'Link text...' },
        { key: 'linkType', label: 'Link Type', type: 'link-type' },
        { key: 'href', label: 'URL', type: 'text', placeholder: 'https://...' },
        { key: 'pageId', label: 'Page', type: 'page-select' },
        {
            key: 'variant',
            label: 'Variant',
            type: 'select',
            options: [
                { value: 'default', label: 'Default' },
                { value: 'muted', label: 'Muted' },
                { value: 'primary', label: 'Primary' },
                { value: 'underline', label: 'Underline' },
            ]
        },
        {
            key: 'size',
            label: 'Size',
            type: 'button-group',
            options: [
                { value: 'sm', label: 'S' },
                { value: 'md', label: 'M' },
                { value: 'lg', label: 'L' },
            ]
        },
        { key: 'openInNewTab', label: 'Open in new tab', type: 'boolean' },
    ],

    text: [
        { key: 'content', label: 'Content', type: 'text', placeholder: 'Enter text...' },
        {
            key: 'as',
            label: 'Type',
            type: 'button-group',
            options: [
                { value: 'heading', label: 'Heading' },
                { value: 'paragraph', label: 'Paragraph' },
                { value: 'eyebrow', label: 'Eyebrow' },
            ]
        },
        // Size is handled by custom TextSizeSelector component
        {
            key: 'align',
            label: 'Alignment',
            type: 'button-group',
            options: [
                { value: 'left', label: 'Left' },
                { value: 'center', label: 'Center' },
                { value: 'right', label: 'Right' },
            ]
        },
    ],

    image: [
        { key: 'src', label: 'Source URL', type: 'text', placeholder: 'https://...' },
        { key: 'alt', label: 'Alt Text', type: 'text', placeholder: 'Image description...' },
        { key: 'caption', label: 'Caption', type: 'text', placeholder: 'Optional caption...' },
        {
            key: 'aspectRatio',
            label: 'Aspect Ratio',
            type: 'select',
            options: [
                { value: 'auto', label: 'Auto' },
                { value: 'square', label: 'Square (1:1)' },
                { value: '16/9', label: 'Widescreen (16:9)' },
                { value: '4/3', label: 'Standard (4:3)' },
                { value: '3/2', label: 'Photo (3:2)' },
                { value: '21/9', label: 'Ultrawide (21:9)' },
            ]
        },
        {
            key: 'objectFit',
            label: 'Object Fit',
            type: 'select',
            options: [
                { value: 'cover', label: 'Cover' },
                { value: 'contain', label: 'Contain' },
                { value: 'fill', label: 'Fill' },
                { value: 'none', label: 'None' },
            ]
        },
        {
            key: 'rounded',
            label: 'Rounded',
            type: 'button-group',
            options: [
                { value: 'none', label: 'None' },
                { value: 'sm', label: 'S' },
                { value: 'md', label: 'M' },
                { value: 'lg', label: 'L' },
                { value: 'full', label: 'Full' },
            ]
        },
    ],

    video: [
        { key: 'videoSrc', label: 'Video URL', type: 'text', placeholder: 'https://...' },
        {
            key: 'videoProvider',
            label: 'Provider',
            type: 'button-group',
            options: [
                { value: 'self-hosted', label: 'Self-hosted' },
                { value: 'youtube', label: 'YouTube' },
                { value: 'vimeo', label: 'Vimeo' },
            ]
        },
        { key: 'videoId', label: 'Video ID', type: 'text', placeholder: 'YouTube/Vimeo video ID...' },
        { key: 'poster', label: 'Poster Image', type: 'text', placeholder: 'https://...' },
        { key: 'autoplay', label: 'Autoplay', type: 'boolean', description: 'Auto-play video on load' },
        { key: 'muted', label: 'Muted', type: 'boolean', description: 'Mute audio' },
        { key: 'loop', label: 'Loop', type: 'boolean', description: 'Loop playback' },
        { key: 'controls', label: 'Show Controls', type: 'boolean', description: 'Show player controls' },
        {
            key: 'aspectRatio',
            label: 'Aspect Ratio',
            type: 'select',
            options: [
                { value: 'auto', label: 'Auto' },
                { value: '16/9', label: 'Widescreen (16:9)' },
                { value: '4/3', label: 'Standard (4:3)' },
                { value: '1/1', label: 'Square (1:1)' },
                { value: '21/9', label: 'Ultrawide (21:9)' },
            ]
        },
        {
            key: 'rounded',
            label: 'Rounded',
            type: 'button-group',
            options: [
                { value: 'none', label: 'None' },
                { value: 'sm', label: 'S' },
                { value: 'md', label: 'M' },
                { value: 'lg', label: 'L' },
                { value: 'full', label: 'Full' },
            ]
        },
    ],

    icon: [
        { key: 'iconName', label: 'Icon', type: 'icon-search' },
        {
            key: 'size',
            label: 'Size',
            type: 'button-group',
            options: [
                { value: 'sm', label: 'S' },
                { value: 'md', label: 'M' },
                { value: 'lg', label: 'L' },
                { value: 'xl', label: 'XL' },
            ]
        },
        {
            key: 'color',
            label: 'Color',
            type: 'select',
            options: [
                { value: 'default', label: 'Default' },
                { value: 'muted', label: 'Muted' },
                { value: 'primary', label: 'Primary' },
                { value: 'secondary', label: 'Secondary' },
                { value: 'accent', label: 'Accent' },
            ]
        },
        { key: 'strokeWidth', label: 'Stroke Width', type: 'number', min: 1, max: 4, step: 0.5 },
    ],

    divider: [
        {
            key: 'orientation',
            label: 'Orientation',
            type: 'button-group',
            options: [
                { value: 'horizontal', label: 'Horizontal' },
                { value: 'vertical', label: 'Vertical' },
            ]
        },
        {
            key: 'variant',
            label: 'Style',
            type: 'button-group',
            options: [
                { value: 'solid', label: 'Solid' },
                { value: 'dashed', label: 'Dashed' },
                { value: 'dotted', label: 'Dotted' },
            ]
        },
        {
            key: 'thickness',
            label: 'Thickness',
            type: 'button-group',
            options: [
                { value: 'thin', label: 'Thin' },
                { value: 'medium', label: 'Medium' },
                { value: 'thick', label: 'Thick' },
            ]
        },
        {
            key: 'color',
            label: 'Color',
            type: 'select',
            options: [
                { value: 'default', label: 'Default' },
                { value: 'muted', label: 'Muted' },
                { value: 'primary', label: 'Primary' },
                { value: 'accent', label: 'Accent' },
            ]
        },
        {
            key: 'length',
            label: 'Length',
            type: 'select',
            options: [
                { value: 'full', label: 'Full' },
                { value: '3/4', label: '75%' },
                { value: '1/2', label: '50%' },
                { value: '1/4', label: '25%' },
            ]
        },
        {
            key: 'spacing',
            label: 'Spacing',
            type: 'button-group',
            options: [
                { value: 'sm', label: 'S' },
                { value: 'md', label: 'M' },
                { value: 'lg', label: 'L' },
            ]
        },
    ],

    'blog-post-card': [
        { key: 'title', label: 'Title', type: 'text', placeholder: 'Post title...' },
        { key: 'excerpt', label: 'Excerpt', type: 'text', placeholder: 'Short summary...' },
        { key: 'category', label: 'Category', type: 'text', placeholder: 'News' },
        { key: 'date', label: 'Date', type: 'text', placeholder: 'Apr 14, 2026' },
        { key: 'readTime', label: 'Read Time', type: 'text', placeholder: '5 min read' },
        { key: 'author', label: 'Author', type: 'text', placeholder: 'Editorial Team' },
        { key: 'href', label: 'URL', type: 'text', placeholder: '/blog/post' },
        { key: 'src', label: 'Image URL', type: 'text', placeholder: 'https://...' },
        { key: 'alt', label: 'Image Alt', type: 'text', placeholder: 'Blog post image' },
    ],

    'blog-post-meta': [
        { key: 'category', label: 'Category', type: 'text', placeholder: 'News' },
        { key: 'date', label: 'Date', type: 'text', placeholder: 'Apr 14, 2026' },
        { key: 'readTime', label: 'Read Time', type: 'text', placeholder: '5 min read' },
        { key: 'author', label: 'Author', type: 'text', placeholder: 'Editorial Team' },
    ],
};
