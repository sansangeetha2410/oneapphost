# Enterprise Components Specification (Master Enterprise Design System)

## 1. Master File Governance & Design System Principles

### 1.1 Governance Rule & Product-Agnostic Mandate
`Enterprise Components.md` is a product-agnostic design system repository. Every project is treated as a source of reusable design patterns, interaction models, behaviors, and states — **never** as a source of reusable business terminology, project titles, corporate entities, or domain workflows.

- **Extraction Principle**: `EXTRACT → ABSTRACT → NORMALIZE → CONSOLIDATE → MERGE`
- **Deduplication Rule**: Existing component capabilities are extended and enhanced rather than duplicated.
- **Domain Independence**: Project names, business entities (e.g., DMA, Dealer, Policy, Commission, BRD), and specific workflow language are stripped and replaced with generic enterprise abstractions (e.g., Managed Entity, Associated Entity, Record, Operations Workspace).

---

### 1.2 Design Tokens & CSS Variables

Add the following Google Fonts, Tailwind CSS CDN, and Lucide Icons script inside the `<head>` of your project:

```html
<!-- Google Fonts: Noto Sans for UI/Labels & Quantitative Data -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Noto+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,400&display=swap" rel="stylesheet">

<!-- Tailwind CSS CDN -->
<script src="https://cdn.tailwindcss.com"></script>

<!-- Lucide Icons CDN -->
<script src="https://unpkg.com/lucide@latest"></script>

<!-- Tailwind Theme Extension -->
<script>
    tailwind.config = {
        theme: {
            extend: {
                colors: {
                    brand: {
                        primary: '#0053E5',
                        hover: '#003BB0',
                        medium: '#E1E9FF',
                        light: '#F0F5FF',
                        border: '#E2E8F0',
                        textPrimary: '#1E293B',
                        textSecondary: '#64748B'
                    }
                },
                fontFamily: {
                    sans: ['"Noto Sans"', 'sans-serif'],
                    quantitative: ['"Noto Sans"', 'sans-serif']
                }
            }
        }
    }
</script>
```

#### Native CSS Variables & Global Hover Rules
Include these CSS definitions inside your `<style>` block:

```css
:root {
    --color-text-primary: #1E293B;
    --color-text-secondary: #64748B;
    --color-text-brand: #0053E5;
    --color-border-primary: #E2E8F0;
    --color-border-brand: #0053E5;
    --color-bg-canvas: #F8FAFC;
    --color-bg-surface: #FFFFFF;
    --color-bg-brand: #0053E5;
    --color-bg-brand-light: #F0F5FF;
    --color-bg-brand-medium: #E1E9FF;
    --font-heading: 'Noto Sans', sans-serif;
    --font-body: 'Noto Sans', sans-serif;
    --brand-primary: #0053E5;
    --brand-hover: #003BB0;
}

body {
    font-family: var(--font-body);
    background-color: var(--color-bg-canvas);
    color: var(--color-text-primary);
}

/* Tabular Numeric Data Rule */
.numeric-data, .font-quantitative {
    font-family: 'Noto Sans', sans-serif !important;
    font-variant-numeric: tabular-nums !important;
}

/* CRITICAL OVERFLOW FIX: Allow floating tooltips to project outside sidebar boundary */
#sidebar,
#sidebar nav {
    overflow: visible !important;
}

/* Expanded Sidebar State (w-64): STRICT LEFT ALIGNMENT for Logo, Items, and Section Headers */
#sidebar.w-64 .nav-item,
#sidebar.md\:w-64 .nav-item,
#sidebar.w-64 .logout-item,
#sidebar.md\:w-64 .logout-item {
    justify-content: flex-start !important;
    padding-left: 0.75rem !important;
    padding-right: 0.75rem !important;
    text-align: left !important;
}

#sidebar.w-64 #sidebar-logo-container,
#sidebar.md\:w-64 #sidebar-logo-container,
#sidebar.w-64 #sidebar-logo-brand-wrap,
#sidebar.md\:w-64 #sidebar-logo-brand-wrap {
    justify-content: flex-start !important;
}

/* Collapsed Sidebar State (w-20): CENTER ALIGNMENT */
#sidebar.w-20 #sidebar-logo-container,
#sidebar.md\:w-20 #sidebar-logo-container,
#sidebar.w-20 #sidebar-logo-brand-wrap,
#sidebar.md\:w-20 #sidebar-logo-brand-wrap {
    justify-content: center !important;
}

#sidebar.w-20 .nav-item,
#sidebar.md\:w-20 .nav-item,
#sidebar.w-20 .logout-item,
#sidebar.md\:w-20 .logout-item {
    justify-content: center !important;
    padding-left: 0 !important;
    padding-right: 0 !important;
}

/* Unselected Navigation Links: Darker Grey Icons & Transparent Hover Highlight */
#sidebar nav a:not(.bg-brand-primary) {
    color: #334155 !important;
}

#sidebar nav a:not(.bg-brand-primary) i,
#sidebar nav a:not(.bg-brand-primary) svg {
    color: #334155 !important; /* Darker Slate Grey */
    transition: color 0.2s ease;
}

#sidebar nav a:not(.bg-brand-primary):hover {
    background-color: transparent !important;
    color: var(--brand-primary, #0053E5) !important;
    box-shadow: none !important;
    backdrop-filter: none !important;
    transform: none !important;
}

#sidebar nav a:not(.bg-brand-primary):hover .sidebar-text,
#sidebar nav a:not(.bg-brand-primary):hover i,
#sidebar nav a:not(.bg-brand-primary):hover svg {
    color: var(--brand-primary, #0053E5) !important;
}

/* High-Contrast Dark Pill Hint Text Tooltips - STRICT WHITE TEXT */
.sidebar-tooltip,
.sidebar-tooltip *,
#sidebar .sidebar-tooltip,
#sidebar .sidebar-tooltip *,
#sidebar nav a:hover .sidebar-tooltip,
#sidebar nav a:hover .sidebar-tooltip * {
    color: #FFFFFF !important;
}

.sidebar-tooltip {
    position: absolute !important;
    left: calc(100% + 12px) !important;
    top: 50% !important;
    transform: translateY(-50%) !important;
    background-color: #18181B !important; /* Dark Pill Finish */
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
    box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 8px 10px -6px rgba(0, 0, 0, 0.25) !important;
    font-weight: 700 !important;
    font-size: 12px !important;
    line-height: 1.2 !important;
    border-radius: 8px !important;
    padding: 7px 12px !important;
    z-index: 99999 !important;
    white-space: nowrap !important;
    pointer-events: none !important;
    display: none !important;
    align-items: center !important;
    justify-content: center !important;
}

/* Selected State: STRICTLY NO HOVER EFFECT, NO SHEEN, NO ANIMATION */
#sidebar nav a.bg-brand-primary {
    position: relative;
    background-color: #0053E5 !important;
    color: #FFFFFF !important;
    box-shadow: 0 4px 12px rgba(0, 83, 229, 0.22) !important;
    transform: none !important;
}

#sidebar nav a.bg-brand-primary::after,
#sidebar nav a.bg-brand-primary:hover::after {
    display: none !important;
    content: none !important;
}

#sidebar nav a.bg-brand-primary:hover,
#sidebar nav a.bg-brand-primary:active,
#sidebar nav a.bg-brand-primary:focus {
    background-color: #0053E5 !important;
    color: #FFFFFF !important;
    transform: none !important;
    box-shadow: 0 4px 12px rgba(0, 83, 229, 0.22) !important;
}

#sidebar nav a.bg-brand-primary:hover i,
#sidebar nav a.bg-brand-primary:hover svg,
#sidebar nav a.bg-brand-primary:hover span {
    color: #FFFFFF !important;
}

/* Red / Logout Link Rules */
#sidebar a.text-red-500 i,
#sidebar a.text-red-500 svg {
    color: #EF4444 !important;
}

#sidebar a.text-red-500:hover {
    background-color: transparent !important;
    color: #EF4444 !important;
}

/* Disable Flash Animation on Inactive Links */
#sidebar nav a:not(.bg-brand-primary)::after,
#sidebar nav a:not(.bg-brand-primary):hover::after {
    display: none !important;
    content: none !important;
}

/* High-Contrast Dark Pill Hint Text Tooltips (Matching User Screenshot) */
.sidebar-tooltip {
    background-color: #18181B !important; /* Dark Pill Finish */
    color: #FFFFFF !important;
    border: 1px solid rgba(255, 255, 255, 0.1) !important;
    box-shadow: 0 14px 30px -4px rgba(0, 0, 0, 0.35), 0 6px 12px -2px rgba(0, 0, 0, 0.2) !important;
    font-weight: 700 !important;
    font-size: 12px !important;
    border-radius: 10px !important;
    padding: 8px 14px !important;
    z-index: 100 !important;
    white-space: nowrap !important;
    pointer-events: none !important;
    align-items: center !important;
    justify-content: center !important;
}

/* Smooth tooltip hover animation in collapsed mode */
#sidebar.w-20 .group:hover > .sidebar-tooltip,
#sidebar.md\:w-20 .group:hover > .sidebar-tooltip {
    display: flex !important;
    animation: tooltipSlideIn 0.18s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

@keyframes tooltipSlideIn {
    from {
        opacity: 0;
        transform: translateY(-50%) translateX(-6px) scale(0.96);
    }
    to {
        opacity: 1;
        transform: translateY(-50%) translateX(0) scale(1);
    }
}

/* Button Interactive Micro-Animations */
button, .btn-interactive, .p360-tab-btn {
    position: relative;
    overflow: hidden;
    transition: all 0.22s cubic-bezier(0.16, 1, 0.3, 1) !important;
}

button:not(.no-glass):hover, .btn-interactive:hover, .p360-tab-btn:hover {
    transform: translateY(-1.5px) !important;
}

button:not(.no-glass):active, .btn-interactive:active, .p360-tab-btn:active {
    transform: translateY(0.5px) scale(0.97) !important;
    transition-duration: 0.08s !important;
}

button.bg-brand-primary:hover, .bg-brand-primary.p360-tab-btn:hover {
    background-color: var(--brand-hover, #003BB0) !important;
    box-shadow: 0 6px 16px rgba(0, 83, 229, 0.35) !important;
}

/* Popover & Profile Trigger Protection from Sheen */
#header-profile-trigger, .no-glass {
    box-shadow: none !important;
    backdrop-filter: none !important;
    transform: none !important;
}
#header-profile-trigger::after, .no-glass::after, #profile-dropdown *::after {
    display: none !important;
    content: none !important;
}
```

---

### 1.3 Core Visual & Interaction Rules

#### A. Typography & Numeric Formatting Standard
- **Single Font Restrictive Mandate**: Noto Sans is enforced across all UI copy, labels, headers, buttons, inputs, tables, and quantitative elements (`font-family: 'Noto Sans', sans-serif !important;`).
- **Tabular Numeric Alignment**: All quantitative data (counts, currency values, dates, timestamps, reference IDs) must apply `font-variant-numeric: tabular-nums` via `.numeric-data` or `.font-quantitative`.

#### B. Mandatory Corner Radius Standard
- Sharp 0px corners are strictly prohibited.
- **Inputs & Field Controls**: `border-radius: 8px` to `10px`.
- **Card Containers & Modals**: `border-radius: 12px` to `16px`.
- **Status Badges**: `border-radius: 6px` to `20px`.

#### C. Zero Top & Left Card Accent Bars
- Standardize uniform 1px slate borders (`border: 1px solid #E2E8F0`) with rounded corners across all cards.
- Zero top-stroke (`border-top`) and zero left-stroke (`border-left`) colored accent bars are enforced.
- Color differentiation for KPI cards must be applied strictly to inner elements (icon badge background/stroke, icon tint, and quantitative metric text color).

#### D. Casing & Text Labels
- **Sentence Case & Title Case Only**: Labels, headers, buttons, and badges must use Sentence Case (e.g., `Customer name`) or Title Case (e.g., `Scenarios & Governance`).
- **No ALL-CAPS**: Standard copy and labels must never be written in ALL-CAPS.

#### E. Zero Emojis Policy
- Emojis are strictly banned across all components, badges, and headers.
- Clean vector icons (Lucide SVG icons) are used exclusively.

#### F. Universal Status Badge Matrix
| Status Result | Class | Text Color | Fill Background | Border Stroke |
| :--- | :--- | :--- | :--- | :--- |
| **Active / Approved / Yes** | `.badge-cert-yes` | `#16A34A` (Green) | `#F0FDF4` | `#BBF7D0` |
| **Inactive / Rejected / No** | `.badge-cert-no` | `#DC2626` (Red) | `#FEF2F2` | `#FECACA` |
| **Conditional / Pending** | `.badge-cert-conditional` | `#D97706` (Amber) | `#FFFBEB` | `#FDE68A` |

---

## 2. Core Shell Components & Enhancements

### 2.1 Component 1: Page Preloader (`#component-preloader`)

#### Enhancement Summary
- **Component**: Page Preloader
- **New Additions**: Standardized Noto Sans loading status text slot and high-contrast backdrop overlay.
- **Reason For Addition**: Promoted from project preloader to provide smooth initialization feedback across heavy enterprise applications.

```html
<section id="component-preloader" aria-label="Page Preloader Component">
    <div id="page-preloader"
        class="fixed inset-0 z-[10000] bg-white flex flex-col items-center justify-center transition-opacity duration-300">
        <div class="relative flex items-center justify-center">
            <div class="w-16 h-16 rounded-full border-3 border-slate-100 border-t-brand-primary animate-spin"></div>
            <div class="absolute inset-0 flex items-center justify-center animate-pulse">
                <svg class="h-7 w-auto text-brand-primary" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path>
                </svg>
            </div>
        </div>
        <p class="mt-4 text-xs font-semibold text-slate-500 tracking-wide animate-pulse">Initializing Workspace...</p>
    </div>
</section>
```

---

### 2.2 Component 2: Enterprise Side Navigation Menu (`#sidebar`)

#### Enhancement Summary
- **Component**: Enterprise Side Navigation Menu
- **New Additions**: Product-agnostic logo fallbacks, abstract module bindings, centered collapsed alignment with strict expanded left alignment, dark pill popover hint tooltips with white text, dark slate grey unselected icons, and static selected item state.
- **Reason For Addition**: Standardized enterprise application navigation across collapsed icon-only (`w-20`) and expanded workspace (`w-64`) viewports with zero clipping issues and quiet item selection.

```html
<!-- Mobile Sidebar Backdrop Overlay -->
<div id="sidebar-backdrop" onclick="toggleSidebarCollapse()"
    class="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-40 hidden md:hidden transition-opacity"></div>

<!-- Left Navigation Sidebar Component -->
<aside id="sidebar" aria-label="Sidebar Navigation Component"
    class="fixed inset-y-0 left-0 z-50 w-20 md:w-20 px-2 bg-white border-r border-slate-200/80 flex flex-col h-screen p-4 transition-all duration-300 -translate-x-full md:translate-x-0 md:sticky md:top-0 md:z-40 shrink-0">

    <!-- Brand Logo Container -->
    <div class="pb-4 shrink-0 border-b border-slate-100/60 mb-2">
        <div id="sidebar-logo-container" class="transition-all duration-300 w-full flex items-center justify-center">
            <div id="sidebar-logo-brand-wrap" class="flex items-center gap-3">
                <img id="sidebar-logo" src="logo.svg" alt="Enterprise Logo"
                    class="h-8 w-8 object-contain transition-all mx-auto shrink-0"
                    onerror="this.onerror=null; this.src='data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'32\' height=\'32\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%230053E5\' stroke-width=\'2.5\' stroke-linecap=\'round\' stroke-linejoin=\'round\'><rect x=\'2\' y=\'7\' width=\'20\' height=\'14\' rx=\'2\' ry=\'2\'/><path d=\'M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16\'/></svg>';">
                <span class="sidebar-text hidden font-extrabold text-slate-800 text-sm tracking-tight whitespace-nowrap">Enterprise System</span>
            </div>
        </div>
    </div>

    <!-- Navigation Links Container -->
    <nav class="flex-1 no-scrollbar py-2 space-y-4">
        
        <!-- Section 1: Navigation -->
        <div>
            <!-- Section Header with Tooltip on Hover in Collapsed Mode -->
            <div class="sidebar-label group relative flex items-center my-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider transition-all cursor-default">
                <span class="sidebar-text hidden w-full px-3 text-left">Navigation</span>
                <div class="sidebar-divider block w-full h-[1px] bg-slate-200/80 my-1 mx-2"></div>
                
                <!-- Section Tooltip -->
                <span class="sidebar-tooltip">
                    <span>Navigation Section</span>
                </span>
            </div>

            <div class="space-y-1.5" id="nav-group-primary">
                <!-- Dashboard Item (Active Selected State) -->
                <a href="#" onclick="setActiveNav(this);"
                    class="nav-item group relative flex items-center justify-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold bg-brand-primary text-white shadow-md shadow-brand-primary/20 transition-all">
                    <i data-lucide="layout-grid" class="w-5 h-5 text-white shrink-0"></i>
                    <span data-template-param="menuDashboard" class="sidebar-text hidden font-semibold whitespace-nowrap">Dashboard</span>
                    
                    <!-- Dark Pill Hint Text Tooltip -->
                    <span class="sidebar-tooltip">
                        <span data-template-param="menuDashboard">Dashboard</span>
                    </span>
                </a>

                <!-- Primary Module -->
                <a href="#" onclick="setActiveNav(this);"
                    class="nav-item group relative flex items-center justify-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:text-brand-primary transition-colors">
                    <i data-lucide="file-text" class="w-5 h-5 text-slate-700 shrink-0"></i>
                    <span data-template-param="menuPrimaryModule" class="sidebar-text hidden whitespace-nowrap">Primary Module</span>
                    
                    <!-- Dark Pill Hint Text Tooltip -->
                    <span class="sidebar-tooltip">
                        <span data-template-param="menuPrimaryModule">Primary Module</span>
                    </span>
                </a>

                <!-- Analytics & Reports -->
                <a href="#" onclick="setActiveNav(this);"
                    class="nav-item group relative flex items-center justify-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:text-brand-primary transition-colors">
                    <i data-lucide="bar-chart-3" class="w-5 h-5 text-slate-700 shrink-0"></i>
                    <span data-template-param="menuAnalytics" class="sidebar-text hidden font-semibold whitespace-nowrap">Analytics & Reports</span>
                    
                    <!-- Dark Pill Hint Text Tooltip -->
                    <span class="sidebar-tooltip">
                        <span data-template-param="menuAnalytics">Analytics & Reports</span>
                    </span>
                </a>
            </div>
        </div>

        <!-- Section 2: Operations -->
        <div>
            <!-- Section Header with Tooltip on Hover in Collapsed Mode -->
            <div class="sidebar-label group relative flex items-center my-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider transition-all cursor-default">
                <span class="sidebar-text hidden w-full px-3 text-left">Operations</span>
                <div class="sidebar-divider block w-full h-[1px] bg-slate-200/80 my-1 mx-2"></div>
                
                <!-- Section Tooltip -->
                <span class="sidebar-tooltip">
                    <span>Operations Section</span>
                </span>
            </div>

            <div class="space-y-1.5" id="nav-group-operations">
                <!-- Entity Records -->
                <a href="#" onclick="setActiveNav(this);"
                    class="nav-item group relative flex items-center justify-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:text-brand-primary transition-colors">
                    <i data-lucide="layers" class="w-5 h-5 text-slate-700 shrink-0"></i>
                    <span data-template-param="menuEntities" class="sidebar-text hidden font-semibold whitespace-nowrap">Managed Entities</span>
                    
                    <!-- Dark Pill Hint Text Tooltip -->
                    <span class="sidebar-tooltip">
                        <span data-template-param="menuEntities">Managed Entities</span>
                    </span>
                </a>

                <!-- Audit Logs -->
                <a href="#" onclick="setActiveNav(this);"
                    class="nav-item group relative flex items-center justify-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:text-brand-primary transition-colors">
                    <i data-lucide="shield-check" class="w-5 h-5 text-slate-700 shrink-0"></i>
                    <span data-template-param="menuAudit" class="sidebar-text hidden font-semibold whitespace-nowrap">Governance & Audit</span>
                    
                    <!-- Dark Pill Hint Text Tooltip -->
                    <span class="sidebar-tooltip">
                        <span data-template-param="menuAudit">Governance & Audit</span>
                    </span>
                </a>
            </div>
        </div>

        <!-- Section 3: System -->
        <div>
            <!-- Section Header with Tooltip on Hover in Collapsed Mode -->
            <div class="sidebar-label group relative flex items-center my-2 text-[11px] font-bold text-slate-400 uppercase tracking-wider transition-all cursor-default">
                <span class="sidebar-text hidden w-full px-3 text-left">System</span>
                <div class="sidebar-divider block w-full h-[1px] bg-slate-200/80 my-1 mx-2"></div>
                
                <!-- Section Tooltip -->
                <span class="sidebar-tooltip">
                    <span>System Section</span>
                </span>
            </div>

            <div class="space-y-1.5" id="nav-group-system">
                <!-- Settings -->
                <a href="#" onclick="setActiveNav(this);"
                    class="nav-item group relative flex items-center justify-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-700 hover:text-brand-primary transition-colors">
                    <i data-lucide="settings" class="w-5 h-5 text-slate-700 shrink-0"></i>
                    <span data-template-param="menuSettings" class="sidebar-text hidden font-semibold whitespace-nowrap">System Settings</span>
                    
                    <!-- Dark Pill Hint Text Tooltip -->
                    <span class="sidebar-tooltip">
                        <span data-template-param="menuSettings">System Settings</span>
                    </span>
                </a>
            </div>
        </div>

    </nav>

    <!-- Sidebar Bottom Logout Link -->
    <div class="pt-4 border-t border-slate-100 shrink-0 mt-auto">
        <a href="#" onclick="event.preventDefault();"
            class="logout-item group relative flex items-center justify-center gap-3 px-3 py-2.5 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50 transition-colors">
            <i data-lucide="log-out" class="w-5 h-5 text-red-500 shrink-0"></i>
            <span data-template-param="menuLogout" class="sidebar-text hidden whitespace-nowrap">Logout</span>
            
            <!-- Dark Pill Hint Text Tooltip -->
            <span class="sidebar-tooltip">
                <span data-template-param="menuLogout">Logout</span>
            </span>
        </a>
    </div>
</aside>
```

#### JavaScript Handlers
```javascript
let isExpanded = false;

function toggleSidebarCollapse() {
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebar-backdrop');
    if (!sidebar) return;

    const isMobile = window.innerWidth < 768;
    if (isMobile) {
        const isMobileHidden = sidebar.classList.contains('-translate-x-full');
        if (isMobileHidden) {
            sidebar.classList.remove('-translate-x-full');
            sidebar.classList.add('translate-x-0', 'w-64');
            backdrop.classList.remove('hidden');
            showSidebarElements(true);
        } else {
            sidebar.classList.add('-translate-x-full');
            sidebar.classList.remove('translate-x-0');
            backdrop.classList.add('hidden');
        }
    } else {
        isExpanded = !isExpanded;
        setSidebarState(isExpanded ? 'expanded' : 'collapsed');
    }
}

function setSidebarState(state) {
    const sidebar = document.getElementById('sidebar');
    const logoContainer = document.getElementById('sidebar-logo-container');
    if (!sidebar) return;

    if (state === 'expanded') {
        isExpanded = true;
        sidebar.classList.remove('w-20', 'md:w-20');
        sidebar.classList.add('w-64', 'md:w-64');
        showSidebarElements(true);

        if (logoContainer) {
            logoContainer.classList.remove('justify-center');
            logoContainer.classList.add('justify-start');
        }
    } else {
        isExpanded = false;
        sidebar.classList.remove('w-64', 'md:w-64');
        sidebar.classList.add('w-20', 'md:w-20');
        showSidebarElements(false);

        if (logoContainer) {
            logoContainer.classList.remove('justify-start');
            logoContainer.classList.add('justify-center');
        }
    }
}

function showSidebarElements(show) {
    const texts = document.querySelectorAll('.sidebar-text');
    const navItems = document.querySelectorAll('.nav-item, .logout-item');

    texts.forEach(el => {
        if (show) el.classList.remove('hidden');
        else el.classList.add('hidden');
    });

    navItems.forEach(item => {
        if (show) {
            item.classList.remove('justify-center');
            item.classList.add('justify-start');
        } else {
            item.classList.remove('justify-start');
            item.classList.add('justify-center');
        }
    });
}

function setActiveNav(element) {
    if (event) event.preventDefault();

    const allNavs = document.querySelectorAll('.nav-item');
    allNavs.forEach(nav => {
        nav.classList.remove('bg-brand-primary', 'text-white', 'shadow-md', 'shadow-brand-primary/20', 'font-bold');
        nav.classList.add('text-slate-700', 'font-semibold');
        
        const icon = nav.querySelector('i, svg');
        if (icon) {
            icon.classList.remove('text-white');
            icon.classList.add('text-slate-700');
            icon.style.color = '#334155';
        }
    });

    element.classList.remove('text-slate-700', 'font-semibold');
    element.classList.add('bg-brand-primary', 'text-white', 'shadow-md', 'shadow-brand-primary/20', 'font-bold');
    
    const icon = element.querySelector('i, svg');
    if (icon) {
        icon.classList.remove('text-slate-700');
        icon.classList.add('text-white');
        icon.style.color = '#FFFFFF';
    }
}
```

---

### 2.3 Component 3: Top Workspace Header & Gradient Profile Card (`#component-top-header`)

#### Enhancement Summary
- **Component**: Top Workspace Header & Gradient Profile Card
- **New Additions**: Generic corporate profile parameters, neutral employee IDs, and normalized branch references.
- **Reason For Addition**: Replaced specific employee names, email domains, and branch locations with generic enterprise template bindings.

```html
<header id="component-top-header" aria-label="Top Workspace Header Component"
    class="h-16 px-4 md:px-[1.1rem] bg-white border-b border-slate-100 flex items-center justify-between sticky top-0 z-30 shadow-2xs">

    <!-- Header Left Controls -->
    <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button type="button" onclick="toggleSidebarCollapse()" title="Toggle Sidebar" id="sidebar-toggle-btn"
            class="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center transition-all cursor-pointer border-0 shadow-2xs shrink-0">
            <i id="sidebar-toggle-icon" data-lucide="menu" class="w-5 h-5 md:hidden"></i>
            <i id="sidebar-toggle-icon-desktop" data-lucide="chevron-right" class="w-5 h-5 hidden md:block"></i>
        </button>

        <h1 id="template-project-name" data-template-param="projectName"
            class="text-xs sm:text-base font-bold text-slate-800 tracking-tight truncate">
            Enterprise Application Workspace
        </h1>
    </div>

    <!-- Header Right Controls -->
    <div class="flex items-center gap-3 sm:gap-5 shrink-0">

        <!-- Notification Bell Badge Button -->
        <button type="button" title="Notifications" onclick="showToast('No new unread notifications', 'info')"
            class="no-glass relative text-slate-500 hover:text-slate-800 transition-colors border-0 bg-transparent cursor-pointer p-1">
            <i data-lucide="bell" class="w-5 h-5"></i>
            <span class="absolute top-0.5 right-0.5 flex h-2.5 w-2.5">
                <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F04438] opacity-75"></span>
                <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#F04438]"></span>
            </span>
        </button>

        <!-- Profile Dropdown Trigger & Popover Card -->
        <div class="relative">
            <button type="button" id="header-profile-trigger" onclick="toggleProfileDropdown()"
                class="no-glass flex items-center gap-3 pl-2 cursor-pointer select-none border-0 bg-transparent text-left focus:outline-none">
                <div class="w-9 h-9 rounded-full bg-slate-200 overflow-hidden border border-slate-300 flex items-center justify-center font-bold text-brand-primary text-xs shadow-2xs">
                    <span id="template-avatar-initials-trigger" data-template-param="userInitials">EA</span>
                </div>
                <div class="hidden sm:block text-left">
                    <div id="template-user-name-trigger" data-template-param="userName"
                        class="text-xs font-bold text-slate-800 leading-tight">Enterprise User</div>
                    <div id="template-user-role-trigger" data-template-param="userRole"
                        class="text-[10px] font-medium text-slate-500 mt-1">Operations Specialist</div>
                </div>
                <i id="profile-chevron" data-lucide="chevron-down"
                    class="w-4 h-4 text-slate-400 transition-transform duration-200"></i>
            </button>

            <!-- Gradient Profile Card -->
            <div id="profile-dropdown"
                class="hidden absolute right-0 mt-2.5 w-[90vw] max-w-sm sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200/80 z-50 overflow-hidden transition-all">
                <div class="bg-gradient-to-br from-brand-primary via-[#0048C7] to-brand-hover p-3 text-white relative overflow-hidden">
                    <div class="flex items-center gap-4 relative z-10">
                        <div class="w-12 h-12 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center font-bold text-white text-sm shadow-md overflow-hidden shrink-0">
                            <span data-template-param="userInitials">EA</span>
                        </div>
                        <div class="space-y-1.5">
                            <h4 data-template-param="userName" class="text-sm font-extrabold text-white leading-tight">Enterprise User</h4>
                            <p data-template-param="userRole" class="text-xs text-blue-100 font-medium leading-none">Operations Specialist</p>
                            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-white/15 border border-white/25 text-[10px] font-bold text-white">
                                <i data-lucide="shield-check" class="w-3 h-3 text-emerald-300"></i>
                                <span>EMP</span>
                                <span data-template-param="empId" class="font-quantitative">100421</span>
                            </span>
                        </div>
                    </div>
                </div>

                <!-- Account Metadata Details -->
                <div class="p-3.5 space-y-2 border-b border-slate-100 bg-slate-50/50">
                    <div class="flex items-center gap-3 p-2.5 px-3.5 rounded-xl bg-white border border-slate-100 shadow-2xs">
                        <div class="w-8 h-8 rounded-lg bg-blue-50 text-brand-primary flex items-center justify-center shrink-0">
                            <i data-lucide="mail" class="w-4 h-4"></i>
                        </div>
                        <span data-template-param="userEmail" class="font-bold text-slate-800 text-xs truncate">user@enterprise.com</span>
                    </div>
                    <div class="flex items-center gap-3 p-2.5 px-3.5 rounded-xl bg-white border border-slate-100 shadow-2xs">
                        <div class="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                            <i data-lucide="building-2" class="w-4 h-4"></i>
                        </div>
                        <span data-template-param="branchName" class="font-bold text-slate-800 text-xs truncate">Primary Operations HQ</span>
                    </div>
                </div>

                <!-- Quick Actions -->
                <div class="p-2 space-y-1">
                    <a href="#" onclick="showToast('Opening Account Settings...', 'info'); toggleProfileDropdown();"
                        class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:text-brand-primary transition-all">
                        <i data-lucide="user-cog" class="w-4 h-4 text-slate-400"></i>
                        <span>Account Settings</span>
                    </a>
                    <a href="#" onclick="event.preventDefault(); showToast('Signed out successfully', 'info'); toggleProfileDropdown();"
                        class="flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold text-red-500 hover:bg-red-50 transition-all">
                        <i data-lucide="log-out" class="w-4 h-4 text-red-500"></i>
                        <span>Sign Out</span>
                    </a>
                </div>
            </div>
        </div>

    </div>
</header>
```

---

### 2.4 Component 4: Sub-Navigation Capsule Tab Switcher & Workspace Panels (`#component-subnav-tabs`)

#### Enhancement Summary
- **Component**: Sub-Navigation Capsule Tab Switcher
- **New Additions**: Abstract tab identifiers, modular panel switcher logic, and Noto Sans tabular audit log row integration.
- **Reason For Addition**: Replaced project policy adjustment terminology with generic module and ledger panel abstractions.

```html
<section id="component-subnav-tabs" aria-label="Sub-Navigation Capsule Tab Switcher Component">
    <div class="bg-white border border-slate-200/80 rounded-2xl p-2 shadow-xs overflow-x-auto custom-scrollbar">
        <div class="flex items-center gap-1.5 min-w-max" id="p360-tabs">
            <button type="button" onclick="switchP360Tab(this, 'module1')"
                class="p360-tab-btn bg-brand-primary text-white font-bold text-xs px-4 py-2 rounded-lg shadow-xs transition-all border-0 cursor-pointer flex items-center gap-1">
                <i data-lucide="file-text" class="w-3.5 h-3.5"></i>
                <span>Primary Details</span>
            </button>
            <button type="button" onclick="switchP360Tab(this, 'module2')"
                class="p360-tab-btn bg-transparent text-slate-600 hover:text-brand-primary font-bold text-xs px-4 py-2 rounded-lg transition-colors border-0 cursor-pointer flex items-center gap-1">
                <i data-lucide="pie-chart" class="w-3.5 h-3.5"></i>
                <span>Analytics & Spotlight</span>
            </button>
            <button type="button" onclick="switchP360Tab(this, 'adjustments')"
                class="p360-tab-btn bg-transparent text-slate-600 hover:text-brand-primary font-bold text-xs px-4 py-2 rounded-lg transition-colors border-0 cursor-pointer flex items-center gap-1">
                <i data-lucide="history" class="w-3.5 h-3.5"></i>
                <span>Audit & Activity Log</span>
            </button>
        </div>
    </div>
</section>

<!-- Content Panels Slot -->
<section id="component-content-panels" aria-label="Content Panels Component Slot">
    <div id="p360-panels-container">
        <!-- Panel 1: Primary Details -->
        <div id="tab-panel-module1" class="p360-panel bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div class="flex items-center justify-between">
                <h3 class="text-base font-bold text-slate-800 flex items-center gap-2">
                    <i data-lucide="layout" class="w-5 h-5 text-brand-primary"></i>
                    Workspace Overview
                </h3>
                <span class="px-3 py-1 bg-brand-light text-brand-primary border border-brand-primary/20 text-xs font-bold rounded-full">Active View</span>
            </div>
        </div>

        <!-- Panel 2: Analytics Spotlight -->
        <div id="tab-panel-module2" class="p360-panel hidden bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 class="text-base font-bold text-slate-800 flex items-center gap-2">
                <i data-lucide="pie-chart" class="w-5 h-5 text-brand-primary"></i>
                Analytics & Metrics Spotlight
            </h3>
        </div>

        <!-- Panel 3: Audit Ledger Table -->
        <div id="tab-panel-adjustments" class="p360-panel hidden bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs space-y-4">
            <div class="border border-slate-200 rounded-xl overflow-hidden">
                <div class="bg-slate-50 px-4 py-3 border-b border-slate-200 font-bold text-xs text-slate-700 flex justify-between items-center">
                    <span>Recent Transaction Ledger</span>
                    <span class="text-brand-primary text-[11px] font-semibold">Updated 5m ago</span>
                </div>
                <div class="divide-y divide-slate-100 text-xs">
                    <div class="px-4 py-3 flex items-center justify-between">
                        <span class="font-semibold text-slate-800">Record #REC-804921-A</span>
                        <span class="text-slate-500">Standard Rule Applied</span>
                        <span class="font-bold text-slate-800 font-quantitative">+ $4,850.00</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</section>
```

---

### 2.5 Component 5: Global Toast Notification System (`#toast-container`)

#### Enhancement Summary
- **Component**: Global Toast Notification System
- **New Additions**: Backdrop blur styling, left accent border indicators, dynamic icon switching.
- **Reason For Addition**: Standardized application feedback across four severity levels (`info`, `success`, `warning`, `error`).

```javascript
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    
    let bgStyle = 'bg-white text-slate-800 border-slate-200/90 shadow-2xl border-l-4 border-l-[#0053E5]';
    let iconBg = 'bg-blue-50 text-[#0053E5]';
    let iconName = 'info';

    if (type === 'success') {
        bgStyle = 'bg-white text-slate-800 border-slate-200/90 shadow-2xl border-l-4 border-l-emerald-500';
        iconBg = 'bg-emerald-50 text-emerald-600';
        iconName = 'check-circle-2';
    } else if (type === 'warning') {
        bgStyle = 'bg-white text-slate-800 border-slate-200/90 shadow-2xl border-l-4 border-l-amber-500';
        iconBg = 'bg-amber-50 text-amber-600';
        iconName = 'alert-triangle';
    } else if (type === 'error') {
        bgStyle = 'bg-white text-slate-800 border-slate-200/90 shadow-2xl border-l-4 border-l-red-500';
        iconBg = 'bg-red-50 text-red-600';
        iconName = 'alert-circle';
    }

    toast.className = `toast-enter pointer-events-auto ${bgStyle} text-xs font-bold px-4 py-3 rounded-xl flex items-center gap-3 border backdrop-blur-md`;
    toast.innerHTML = `<div class="w-7 h-7 rounded-lg ${iconBg} flex items-center justify-center shrink-0"><i data-lucide="${iconName}" class="w-4 h-4"></i></div><span class="text-slate-700 font-semibold leading-tight">${message}</span>`;
    container.appendChild(toast);

    if (window.lucide) lucide.createIcons();

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}
```

---

### 2.6 Component 6: HeaderTemplate Configuration & Binding API

#### Enhancement Summary
- **Component**: HeaderTemplate Binding API
- **New Additions**: Product-agnostic parameter bindings for enterprise headers and sidebars.
- **Reason For Addition**: Abstracted hardcoded corporate names into configurable key-value pairs.

```javascript
const HeaderTemplate = {
    config: {
        projectName: 'Enterprise Application Workspace',
        userName: 'Enterprise User',
        userRole: 'Operations Specialist',
        userInitials: 'EA',
        empId: '100421',
        userEmail: 'user@enterprise.com',
        branchName: 'Primary Operations HQ',
        sessionTime: 'Today, 12:30 PM',
        menuDashboard: 'Dashboard',
        menuPrimaryModule: 'Primary Module',
        menuSecondaryModule: 'Secondary Module',
        menuLogout: 'Logout'
    },

    init(customConfig = {}) {
        this.config = { ...this.config, ...customConfig };
        this.applyBindings();
    },

    applyBindings() {
        const elements = document.querySelectorAll('[data-template-param]');
        elements.forEach(el => {
            const paramKey = el.getAttribute('data-template-param');
            if (this.config[paramKey] !== undefined) {
                if (el.tagName === 'IMG') {
                    el.src = this.config[paramKey];
                } else {
                    el.textContent = this.config[paramKey];
                }
            }
        });
    }
};
```

---

## 3. Promoted & Abstracted Enterprise Components

### 3.1 Component 7: Global Search Bar (`#component-global-search`)

#### Purpose
Provides an instant, fuzzy-search input for filtering records and entities across enterprise data grids and workspaces.

#### Use Cases
- High-density data tables and relationship explorer views.
- Instant search across primary entity names, unique identification codes, and metadata.

#### Anatomy
1. **Search Wrapper**: Rounded border container (`border-radius: 8px`).
2. **Search Icon**: Left-aligned vector glass icon (`lucide-search`).
3. **Input Field**: Text input with placeholder text.
4. **Clear Trigger**: Right-aligned clear button (`lucide-x`).

#### Variants
- Standard (White fill with slate border).
- Compact (Small padding for tight headers).

#### States
- **Default**: Slate border (`#E2E8F0`).
- **Focus**: Brand primary ring (`#0053E5`).
- **Active Search**: Clear button visible.
- **Disabled**: Slate background (`#F8FAFC`), muted text.

#### Behaviours
- Typing triggers real-time debounce search filter (250ms).
- Clicking clear button resets query and restores full dataset.

#### Accessibility
- `aria-label="Global Search Bar"`
- Esc key clears active query.

#### Design Tokens
- Border Radius: `8px`
- Typography: Noto Sans 13px (`text-xs`)
- Colors: Surface `#FFFFFF`, Border `#E2E8F0`, Focus Ring `#0053E5`

#### Dos
- Do place at the top-left of data table toolbars.
- Do provide clear placeholder text indicating searchable fields.

#### Don'ts
- Don't require hitting Enter to initiate simple table searches.

```html
<div class="relative w-full sm:w-80">
    <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
    <input type="text" id="global-search-input" placeholder="Search by name, code, or identifier..."
        class="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary transition-all">
    <button type="button" id="btn-clear-search" onclick="document.getElementById('global-search-input').value='';"
        class="hidden absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
        <i data-lucide="x" class="w-3.5 h-3.5"></i>
    </button>
</div>
```

---

### 3.2 Component 8: Advanced Filters Bar (`#component-advanced-filters`)

#### Purpose
Enables users to refine multi-dimensional datasets through dropdown selectors, date ranges, and status chips.

#### Use Cases
- Filtering entity lists by location, status, health score, or date windows.

#### Anatomy
1. **Filter Strip Container**: Flex row container.
2. **Filter Selectors**: Styled dropdown triggers for Status, Region, and Date Range.
3. **Reset Button**: Secondary action to clear all active filters.

#### Variants
- Inline Row (Horizontal toolbar).
- Collapsible Accordion Filter Bar.

#### States
- **Default**: Neutral borders.
- **Filter Active**: Active filter pills highlighted in brand light (`#F0F5FF`).

#### Behaviours
- Selection updates active filter count badge immediately.
- Reset button clears all selections and notifies user via Toast.

#### Accessibility
- `role="toolbar"`, keyboard tab navigation across selectors.

#### Design Tokens
- Border Radius: `8px`
- Gap: `12px`

#### Dos
- Do combine search and filter bars into a cohesive top control strip.

#### Don'ts
- Don't hide primary filter controls inside deep modal popups when screen space allows.

```html
<div class="flex flex-wrap items-center justify-between gap-3 p-3 bg-white border border-slate-200 rounded-xl shadow-2xs">
    <div class="flex flex-wrap items-center gap-2">
        <select class="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-brand-primary">
            <option value="">All Regions</option>
            <option value="north">North Region</option>
            <option value="south">South Region</option>
        </select>
        <select class="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700 focus:outline-none focus:border-brand-primary">
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="pending">Pending</option>
        </select>
    </div>
    <button type="button" onclick="showToast('Filters reset', 'info')" class="px-3 py-1.5 text-xs font-bold text-slate-500 hover:text-brand-primary transition-colors flex items-center gap-1">
        <i data-lucide="rotate-ccw" class="w-3.5 h-3.5"></i>
        <span>Reset Filters</span>
    </button>
</div>
```

---

### 3.3 Component 9: Reusable Summary KPI Cards (`#component-summary-kpi-cards`)

#### Purpose
Displays key quantitative operational metrics, totals, and performance indicators across executive dashboards.

#### Use Cases
- Summary header cards showing counts of active entities, pending items, exception rates, or monetary values.

#### Anatomy
1. **Card Container**: White surface with uniform 1px slate border (`#E2E8F0`), zero top/left colored accent stroke.
2. **KPI Header**: Label copy and themed vector icon badge.
3. **Metric Value**: Quantitative number styled with `.font-quantitative` / `.numeric-data`.
4. **Subtext / Trend**: Helper copy or percentage change indicator.

#### Variants
Available in 12 curated inner color themes:
`blue`, `teal`, `green`, `slate`, `amber`, `rose`, `indigo`, `purple`, `cyan`, `orange`, `sky`, `pink`.

#### States
- **Default**: Elevation shadow-xs.
- **Hover**: Subtle vertical translation (`translateY(-1.5px)`), light elevation glow.

#### Behaviours
- Clicking KPI card filters the associated data table to matching records.

#### Accessibility
- Semantic structure using `dl`, `dt`, `dd` or clear headers.

#### Design Tokens
- Border Radius: `12px`
- Border: Uniform `1px solid #E2E8F0`
- Metric Font: Noto Sans Tabular (`font-variant-numeric: tabular-nums`)

#### Dos
- Do restrict theme colors strictly to the inner icon badge background and metric text color.

#### Don't
- Don't apply colored left-border or top-border accent bars to KPI cards.

```html
<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
    <!-- Blue Theme KPI Card -->
    <div class="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs hover:shadow-md transition-all">
        <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-bold text-slate-500">Total Entities</span>
            <div class="w-8 h-8 rounded-lg bg-blue-50 border border-blue-100 text-brand-primary flex items-center justify-center">
                <i data-lucide="users" class="w-4 h-4"></i>
            </div>
        </div>
        <div class="text-2xl font-extrabold text-brand-primary font-quantitative">1,248</div>
        <p class="text-[11px] font-medium text-slate-400 mt-1">+12% from previous period</p>
    </div>

    <!-- Green Theme KPI Card -->
    <div class="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs hover:shadow-md transition-all">
        <div class="flex items-center justify-between mb-2">
            <span class="text-xs font-bold text-slate-500">Active Mappings</span>
            <div class="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-100 text-emerald-600 flex items-center justify-center">
                <i data-lucide="check-circle-2" class="w-4 h-4"></i>
            </div>
        </div>
        <div class="text-2xl font-extrabold text-emerald-600 font-quantitative">1,180</div>
        <p class="text-[11px] font-medium text-slate-400 mt-1">94.5% operational health</p>
    </div>
</div>
```

---

### 3.4 Component 10: Split-Screen Entity Context Card (`#component-entity-context-card`)

#### Purpose
Presents structural overview and metadata for a selected primary entity in a split-screen layout (Left Panel 35%).

#### Use Cases
- Relationship explorer workspaces, master-detail views, and account summary panels.

#### Anatomy
1. **Header Section**: Entity Title, ID badge, Status pill.
2. **Metadata Grid**: Key-value pairs for Registration Code, Location, Compliance Rating.
3. **Action Footer**: Primary actions (*Edit Profile*, *View History*, *Export*).

#### Variants
- Standard Panel (35% width).
- Full Width Stacked Header.

#### States
- **Loading**: Skeleton placeholder state.
- **Active**: Filled metadata values.

#### Behaviours
- Selection in main data grid updates context card contents smoothly.

#### Accessibility
- `aria-label="Entity Context Panel"`

#### Design Tokens
- Border Radius: `12px` to `16px`
- Surface: `#FFFFFF`

#### Dos
- Do group metadata logically with clean dividers.

#### Don'ts
- Don't overcrowd left panel with secondary log details; use drawers for deep history.

```html
<div class="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
    <div class="flex items-start justify-between">
        <div>
            <h2 class="text-base font-extrabold text-slate-800">Primary Managed Entity</h2>
            <span class="inline-block mt-1 px-2.5 py-0.5 bg-blue-50 text-brand-primary text-[11px] font-bold rounded-md font-quantitative">ID: ENT-804921</span>
        </div>
        <span class="px-2.5 py-1 bg-emerald-50 text-emerald-600 border border-emerald-200 text-xs font-bold rounded-full">Active</span>
    </div>

    <div class="space-y-2 pt-2 border-t border-slate-100 text-xs">
        <div class="flex justify-between"><span class="text-slate-500 font-medium">Region/Branch:</span><span class="font-bold text-slate-800">Central HQ</span></div>
        <div class="flex justify-between"><span class="text-slate-500 font-medium">Tax Identifier:</span><span class="font-bold text-slate-800 font-quantitative">TAX-90218401</span></div>
        <div class="flex justify-between"><span class="text-slate-500 font-medium">Last Modified:</span><span class="font-bold text-slate-800 font-quantitative">Today, 10:15 AM</span></div>
    </div>

    <div class="pt-3 border-t border-slate-100 flex gap-2">
        <button type="button" class="flex-1 py-2 bg-brand-primary text-white text-xs font-bold rounded-lg hover:bg-brand-hover transition-colors">Edit Profile</button>
        <button type="button" class="px-3 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-200 transition-colors">History</button>
    </div>
</div>
```

---

### 3.5 Component 11: Enterprise Data Grid with Expandable Sub-Tabs (`#component-data-grid`)

#### Purpose
Displays dense tabular data with mass selection checkboxes, hover highlights, and expandable row sub-tab panels.

#### Use Cases
- Master entity lists, operational assignments, and audit ledgers.

#### Anatomy
1. **Header Row**: Column names, sorting indicators, mass selection checkbox.
2. **Data Rows**: High-contrast text, tabular numbers, row actions.
3. **Expandable Panel**: Sub-tab container displaying child records, logs, and metrics.

#### Variants
- Standard Clean Table.
- Pinned Column Data Grid.

#### States
- **Hover**: Row background highlight (`#F8FAFC`).
- **Selected**: Light blue fill (`#F0F5FF`).
- **Expanded**: Sub-panel revealed with smooth height transition.

#### Behaviours
- Clicking row chevron toggles sub-tab accordion view.
- Mass selection updates action toolbar state.

#### Accessibility
- Standard `<table>`, `<thead>`, `<tbody>`, `<th>`, `<td>` markup with keyboard focus support.

#### Design Tokens
- Border: `1px solid #E2E8F0`
- Font: Noto Sans Tabular for numeric columns

#### Dos
- Do use tabular numbers for alignment across currency and date columns.

#### Don'ts
- Don't truncate essential identifier codes without providing a hover tooltip.

```html
<div class="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
    <table class="w-full text-left border-collapse text-xs">
        <thead class="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
            <tr>
                <th class="p-3 w-10 text-center"><input type="checkbox" class="rounded border-slate-300 text-brand-primary"></th>
                <th class="p-3">Entity Code</th>
                <th class="p-3">Entity Name</th>
                <th class="p-3">Branch</th>
                <th class="p-3 text-right">Value ($)</th>
                <th class="p-3 text-center">Status</th>
                <th class="p-3 text-center">Actions</th>
            </tr>
        </thead>
        <tbody class="divide-y divide-slate-100 text-slate-700 font-medium">
            <tr class="hover:bg-slate-50/80 transition-colors">
                <td class="p-3 text-center"><input type="checkbox" class="rounded border-slate-300 text-brand-primary"></td>
                <td class="p-3 font-bold text-slate-900 font-quantitative">ENT-1042</td>
                <td class="p-3 font-semibold text-slate-800">Alpha Operations Corp</td>
                <td class="p-3">North Division</td>
                <td class="p-3 text-right font-bold text-slate-900 font-quantitative">$14,250.00</td>
                <td class="p-3 text-center"><span class="px-2 py-0.5 bg-emerald-50 text-emerald-600 text-[11px] font-bold rounded-full">Active</span></td>
                <td class="p-3 text-center">
                    <button type="button" class="text-brand-primary hover:underline font-bold">View</button>
                </td>
            </tr>
        </tbody>
    </table>
</div>
```

---

### 3.6 Component 12: Contextual Slide Drawer (`#component-contextual-drawer`)

#### Purpose
Presents detailed entity properties, associated records, and contextual actions in an off-canvas slide-over panel.

#### Use Cases
- Deep-dive entity details without navigating away from the active grid.

#### Anatomy
1. **Backdrop**: Semi-transparent mask (`bg-slate-900/40`).
2. **Drawer Shell**: Fixed right-aligned container (`w-96` to `w-[500px]`).
3. **Header Controls**: Pin Drawer, Expand Width, Close triggers.
4. **Body Slot**: Accordion sections for details, risk indicators, and notes.

#### Variants
- Standard Drawer (400px).
- Expanded Full Height Drawer (650px).

#### States
- **Closed**: Off-screen (`translate-x-full`).
- **Open**: Visible (`translate-x-0`).

#### Behaviours
- Pressing `Esc` or clicking backdrop closes drawer unless pinned.

#### Accessibility
- `dialog` role, `aria-modal="true"`, focus trap inside drawer.

#### Design Tokens
- Surface: `#FFFFFF`
- Z-Index: `z-50`

#### Dos
- Do retain grid selection highlights while drawer is active.

#### Don'ts
- Don't open nested drawers on top of existing drawers; use tab switches within the drawer body.

```html
<div id="contextual-drawer" class="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white border-l border-slate-200 shadow-2xl transition-transform duration-300 translate-x-full flex flex-col">
    <div class="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <h3 class="text-sm font-bold text-slate-800">Entity Details</h3>
        <div class="flex items-center gap-2">
            <button type="button" title="Close Drawer" onclick="document.getElementById('contextual-drawer').classList.add('translate-x-full')" class="text-slate-400 hover:text-slate-700">
                <i data-lucide="x" class="w-5 h-5"></i>
            </button>
        </div>
    </div>
    <div class="flex-1 overflow-y-auto p-5 space-y-4 text-xs">
        <div class="p-3 bg-blue-50 border border-blue-100 rounded-xl">
            <p class="font-bold text-brand-primary">Relationship Active</p>
            <p class="text-slate-600 mt-1">Entity is currently synchronized across all operational nodes.</p>
        </div>
    </div>
</div>
```

---

### 3.7 Component 13: Impact Structure Flow Visualizer (`#component-impact-visualizer`)

#### Purpose
Visualizes structural changes between current and proposed relationship configurations during reassignments or restructures.

#### Use Cases
- Impact Analysis Center, organizational restructure workflows, and dependency maps.

#### Anatomy
1. **Before Box**: Current state structure.
2. **Transition Arrow**: Vector direction indicator with change summary badge.
3. **After Box**: Proposed state structure with highlighted added/removed nodes.

#### Variants
- Side-by-Side Flow Cards.
- Vertical Tree Alignment.

#### States
- **Added**: Green highlight (`#F0FDF4`, border `#BBF7D0`).
- **Removed**: Red strike/highlight (`#FEF2F2`, border `#FECACA`).
- **Modified**: Amber highlight (`#FFFBEB`, border `#FDE68A`).

#### Behaviours
- Hovering over a modified node highlights affected downstream contracts.

#### Accessibility
- Textual fallback summary provided for screen readers.

#### Design Tokens
- Border Radius: `12px`
- Gap: `16px`

#### Dos
- Do use explicit status badges (Added, Removed, Changed) alongside color cues.

#### Don'ts
- Don't rely solely on color tint to indicate structural changes.

```html
<div class="p-5 bg-white border border-slate-200 rounded-2xl shadow-xs space-y-4">
    <h3 class="text-sm font-bold text-slate-800">Structure Impact Flow</h3>
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 items-center text-xs">
        <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl">
            <span class="text-[10px] font-bold text-slate-400 uppercase">Current Structure</span>
            <p class="font-bold text-slate-800 mt-1">Parent Entity A</p>
            <p class="text-slate-500 font-quantitative">12 Child Nodes</p>
        </div>
        <div class="flex flex-col items-center text-brand-primary font-bold">
            <i data-lucide="arrow-right" class="w-6 h-6"></i>
            <span class="text-[10px]">Reassign 4 Nodes</span>
        </div>
        <div class="p-3 bg-emerald-50/50 border border-emerald-200 rounded-xl">
            <span class="text-[10px] font-bold text-emerald-600 uppercase">Proposed Structure</span>
            <p class="font-bold text-slate-800 mt-1">Parent Entity B</p>
            <p class="text-emerald-700 font-bold font-quantitative">16 Child Nodes (+4)</p>
        </div>
    </div>
</div>
```

---

### 3.8 Component 14: Version Comparison & Diff Tool (`#component-version-diff`)

#### Purpose
Displays side-by-side historical version comparisons highlighting additions, deletions, and modifications.

#### Use Cases
- Mapping history logs, rule versioning, and document diff views.

#### Anatomy
1. **Timeline Node**: Vertical date and author marker.
2. **Diff Grid**: Side-by-side comparison boxes (`.diff-added`, `.diff-removed`, `.diff-modified`).

#### Variants
- Side-by-Side Dual Column.
- Unified Inline Diff View.

#### States
- **Added (`.diff-added`)**: Green highlight (`#F0FDF4`).
- **Removed (`.diff-removed`)**: Red line-through (`#FEF2F2`).
- **Modified (`.diff-modified`)**: Amber fill (`#FFFBEB`).

#### Behaviours
- Clicking version selector updates diff comparison in real time.

#### Accessibility
- Accessible labels (`Added:`, `Removed:`) prepended for screen readers.

#### Design Tokens
- Monospace font for code/rule diffs; Noto Sans for UI labels.

#### Dos
- Do provide clear author and timestamp metadata for every version.

#### Don'ts
- Don't hide deletion history when performing side-by-side reviews.

```html
<div class="p-4 bg-white border border-slate-200 rounded-xl space-y-3 text-xs">
    <div class="flex items-center justify-between pb-2 border-b border-slate-100">
        <span class="font-bold text-slate-700">Version 2.1 vs Version 2.0</span>
        <span class="text-slate-400 font-quantitative">Modified 2h ago by System Admin</span>
    </div>
    <div class="grid grid-cols-2 gap-3 font-mono text-[11px]">
        <div class="p-2.5 bg-red-50 text-red-700 border border-red-200 rounded-lg">
            <span class="font-bold text-red-800">- Maximum Limit: $10,000</span>
        </div>
        <div class="p-2.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg">
            <span class="font-bold text-emerald-800">+ Maximum Limit: $15,000</span>
        </div>
    </div>
</div>
```

---

### 3.9 Component 15: Audit & Governance Data Log Grid (`#component-audit-grid`)

#### Purpose
Captures and renders immutable system audit trails, change logs, and governance attestations.

#### Use Cases
- Compliance reviews, system event history, and administrative audit screens.

#### Anatomy
1. **Audit Header**: Search input and Export CSV action trigger (`#btn-export-audit`).
2. **Log Table**: Columns for Timestamp, Action Executed, Initiated By, Before Value, After Value, Business Reason.

#### Variants
- Full Page Audit Table.
- Embedded Compact Drawer Audit Feed.

#### States
- **Default**: Clean tabular layout.
- **Exporting**: Action button shows spinner loader.

#### Behaviours
- Clicking export generates instant CSV download of filtered audit logs.

#### Accessibility
- `aria-label="Audit Log Table"`

#### Design Tokens
- Typography: Noto Sans Tabular (`.font-quantitative`) for timestamps and IDs.

#### Dos
- Do format timestamps in clear local standard formats.

#### Don'ts
- Don't truncate compliance reasons; allow row expansion for full text.

```html
<div class="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-2xs">
    <div class="p-3 bg-slate-50 border-b border-slate-200 flex justify-between items-center text-xs font-bold">
        <span>Audit Trail & Activity Log</span>
        <button type="button" onclick="showToast('Exporting audit CSV...', 'info')" class="px-3 py-1 bg-white border border-slate-200 rounded-md text-slate-700 hover:text-brand-primary transition-colors flex items-center gap-1">
            <i data-lucide="download" class="w-3.5 h-3.5"></i>
            <span>Export CSV</span>
        </button>
    </div>
    <div class="divide-y divide-slate-100 text-xs text-slate-700">
        <div class="p-3 flex items-center justify-between">
            <div>
                <p class="font-bold text-slate-800">Entity Reassignment Executed</p>
                <p class="text-slate-400 text-[11px] font-quantitative">Initiated by user@enterprise.com • 2026-09-23 11:42 AM</p>
            </div>
            <span class="px-2.5 py-0.5 bg-blue-50 text-brand-primary text-[11px] font-bold rounded-md">Approved</span>
        </div>
    </div>
</div>
```

---

### 3.10 Component 16: Human-in-the-Loop Governance & Attestation Card (`#component-governance-attestation`)

#### Purpose
Enforces formal human sign-off, attestation confirmation, and stage gating before advancing critical enterprise workflows.

#### Use Cases
- Workflow stage approvals, policy attestations, and compliance sign-offs.

#### Anatomy
1. **Attestation Container**: Highlighted background card (`bg-slate-50` or `bg-brand-light/30`).
2. **Requirement Checklist**: Status indicators for required stage reviews (`✓ Review completed`, `✓ No unsaved changes`).
3. **Confirmation Checkbox**: Form checkbox trigger capturing user intent.
4. **Audit Metadata Banner**: Live captured metadata box (Approved By, Timestamp).
5. **Next Stage CTA**: Action button enabled strictly upon attestation.

#### Variants
- Stage Footer Card.
- Modal Attestation Gate.

#### States
- **Locked**: Checkbox unchecked, Next Stage CTA disabled (`opacity-50 pointer-events-none`).
- **Attested**: Checkbox checked, metadata captured, Next Stage CTA unlocked.

#### Behaviours
- Checking attestation checkbox immediately captures user identity and timestamp without requiring a standalone "Approve" button.

#### Accessibility
- Accessible `checkbox` input with label association; aria-disabled on locked CTAs.

#### Design Tokens
- Border Radius: `12px` to `16px`
- Brand Primary Accent: `#0053E5`

#### Dos
- Do enforce stage gating criteria prior to unlocking checkbox.

#### Don'ts
- Don't create standalone "Approve" buttons when using the attestation checkbox pattern.

```html
<div class="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4">
    <div class="flex items-center gap-2 text-xs font-bold text-slate-700">
        <i data-lucide="shield-check" class="w-4 h-4 text-brand-primary"></i>
        <span>Formal Governance & Attestation Sign-Off</span>
    </div>

    <div class="space-y-1.5 text-xs text-slate-600">
        <div class="flex items-center gap-2 text-emerald-600 font-semibold">
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>All section requirements reviewed</span>
        </div>
        <div class="flex items-center gap-2 text-emerald-600 font-semibold">
            <i data-lucide="check" class="w-4 h-4"></i>
            <span>No pending unsaved changes</span>
        </div>
    </div>

    <label class="flex items-start gap-3 p-3 bg-white border border-slate-200 rounded-xl cursor-pointer select-none">
        <input type="checkbox" id="attestation-checkbox" onchange="toggleGovernanceCTA(this)" class="mt-0.5 rounded border-slate-300 text-brand-primary focus:ring-brand-primary">
        <span class="text-xs font-semibold text-slate-800">
            I confirm that I have formally reviewed and authorized all configuration parameters according to enterprise governance standards.
        </span>
    </label>

    <div id="attestation-metadata" class="hidden p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 font-semibold">
        <span>✓ Stage Approved by </span><strong id="attestation-user">user@enterprise.com</strong><span> on </span><span id="attestation-time" class="font-quantitative">2026-09-23 12:30 PM</span>
    </div>

    <div class="pt-2 flex justify-end">
        <button type="button" id="btn-next-stage" disabled class="px-5 py-2.5 bg-brand-primary text-white text-xs font-bold rounded-xl opacity-50 cursor-not-allowed transition-all">
            Proceed To Next Stage →
        </button>
    </div>
</div>

<script>
function toggleGovernanceCTA(checkbox) {
    const btn = document.getElementById('btn-next-stage');
    const metadata = document.getElementById('attestation-metadata');
    if (checkbox.checked) {
        btn.disabled = false;
        btn.classList.remove('opacity-50', 'cursor-not-allowed');
        metadata.classList.remove('hidden');
        showToast('Attestation confirmed', 'success');
    } else {
        btn.disabled = true;
        btn.classList.add('opacity-50', 'cursor-not-allowed');
        metadata.classList.add('hidden');
    }
}
</script>
```

---

### 3.11 Component 17: Sticky Unsaved Changes Banner (`#component-unsaved-banner`)

#### Purpose
Protects user input by displaying a fixed bottom floating banner whenever unsaved form or grid edits occur.

#### Use Cases
- Inline table editing, modal configuration changes, and multi-step forms.

#### Anatomy
1. **Floating Shell**: Bottom fixed bar (`bottom-6 left-1/2 -translate-x-1/2 z-50`).
2. **Pulsing Indicator**: Amber pulse dot (`bg-amber-500 animate-ping`).
3. **Prompt Copy**: Message warning user of unsaved changes.
4. **Action Triggers**: `Save Changes` CTA and `Discard` CTA.

#### Variants
- Centered Floating Pill.
- Full-Width Bottom Bar.

#### States
- **Hidden**: No unsaved changes (`hidden`).
- **Visible**: Edits detected (`flex`).
- **Saving**: Spinner animation during save operation.

#### Behaviours
- Triggers dynamic 5–10 second stage save experience with cycling status messages upon clicking Save.

#### Accessibility
- `aria-live="polite"`, keyboard focusable action buttons.

#### Design Tokens
- Elevation: `shadow-2xl`
- Border Radius: `16px`

#### Dos
- Do position floating banner above bottom navigation elements.

#### Don'ts
- Don't block essential action buttons with floating banners.

```html
<div id="unsaved-changes-banner" class="hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl items-center gap-4 border border-slate-800 backdrop-blur-md">
    <div class="flex items-center gap-2">
        <span class="relative flex h-2.5 w-2.5">
            <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span class="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-500"></span>
        </span>
        <span class="text-xs font-bold">Unsaved changes detected</span>
    </div>
    <div class="flex items-center gap-2">
        <button type="button" onclick="showToast('Changes discarded', 'info'); document.getElementById('unsaved-changes-banner').classList.add('hidden');" class="px-3 py-1.5 text-xs font-bold text-slate-300 hover:text-white transition-colors">Discard</button>
        <button type="button" onclick="showToast('Saving changes...', 'success'); document.getElementById('unsaved-changes-banner').classList.add('hidden');" class="px-4 py-1.5 bg-brand-primary hover:bg-brand-hover text-white text-xs font-bold rounded-lg shadow-md transition-all">Save Changes</button>
    </div>
</div>
```

---

### 3.12 Component 18: 3-Tier System Error Framework Banners (`#component-error-banners`)

#### Purpose
Standardizes system error and status communications across three severity tiers.

#### Use Cases
- System error messages, timeout notifications, and partial generation warnings.

#### Anatomy
1. **Banner Shell**: Highlighted background card (`.banner-danger`, `.banner-warning`, `.banner-info`).
2. **Icon Badge**: Left-aligned contextual icon.
3. **Message Body**: Error title and detailed description.
4. **Action Triggers**: `Retry`, `Return`, `Regenerate`.

#### Variants
- **Danger (`.banner-danger`)**: Full failure / 504 timeout (Red `#FEF2F2`, stroke `#FECACA`).
- **Warning (`.banner-warning`)**: Partial processing warning (Amber `#FFFBEB`, stroke `#FDE68A`).
- **Info (`.banner-info`)**: Calculating or timeout info (Blue `#F0F5FF`, stroke `#E1E9FF`).

#### States
- **Default**: Visible banner.

#### Behaviours
- Includes Header Error Simulator integration for testing error state rendering.

#### Accessibility
- `role="alert"` for Danger; `role="status"` for Info/Warning.

#### Design Tokens
- Border Radius: `12px`

#### Dos
- Do provide actionable recovery options (e.g., Retry, Regenerate) inside every error banner.

#### Don'ts
- Don't display raw unhandled stack traces directly in user-facing error banners.

```html
<div class="space-y-3">
    <!-- Danger Banner -->
    <div class="p-4 bg-red-50 border border-red-200 rounded-xl flex items-start justify-between text-xs">
        <div class="flex items-start gap-3">
            <div class="w-8 h-8 rounded-lg bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                <i data-lucide="alert-circle" class="w-4 h-4"></i>
            </div>
            <div>
                <h4 class="font-extrabold text-red-900">System Processing Failure</h4>
                <p class="text-red-700 mt-0.5">Unable to synchronize records due to a gateway timeout. Please retry.</p>
            </div>
        </div>
        <button type="button" onclick="showToast('Retrying operation...', 'info')" class="px-3 py-1.5 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors">Retry</button>
    </div>

    <!-- Warning Banner -->
    <div class="p-4 bg-amber-50 border border-amber-200 rounded-xl flex items-start justify-between text-xs">
        <div class="flex items-start gap-3">
            <div class="w-8 h-8 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
                <i data-lucide="alert-triangle" class="w-4 h-4"></i>
            </div>
            <div>
                <h4 class="font-extrabold text-amber-900">Partial Data Processing</h4>
                <p class="text-amber-700 mt-0.5">Operation completed with 2 unverified records requiring manual review.</p>
            </div>
        </div>
        <button type="button" onclick="showToast('Opening review panel...', 'info')" class="px-3 py-1.5 bg-amber-600 text-white font-bold rounded-lg hover:bg-amber-700 transition-colors">Review</button>
    </div>
</div>
```

---

### 3.13 Component 19: Skeleton Loader Component (`#component-skeleton-loader`)

#### Purpose
Provides smooth animated placeholder loading states while data is fetched asynchronously.

#### Use Cases
- Data table row loading, KPI card initialization, and context card skeleton placeholders.

#### Anatomy
1. **Skeleton Shape**: Rectangular, text line, or circular placeholder (`.skeleton`).
2. **Animation Sheen**: Smooth 1.5s wave pulse animation.

#### Variants
- `.skeleton-title` (Height 20px, Width 40%).
- `.skeleton-text` (Height 12px, Width 100%).
- `.skeleton-rect` (Full card height).

#### States
- **Active Loading**: Pulsing wave sheen.

#### Behaviours
- Replaced seamlessly by real content upon API response.

#### Accessibility
- `aria-busy="true"`, `aria-label="Loading content..."`

#### Design Tokens
- Background: Slate 100 (`#F1F5F9`) to Slate 200 (`#E2E8F0`) gradient wave.

#### Dos
- Do mirror the exact layout structure of target cards during skeleton loading.

#### Don'ts
- Don't use static blank white boxes without loading feedback.

```html
<style>
.skeleton {
    background: linear-gradient(90deg, #F1F5F9 25%, #E2E8F0 50%, #F1F5F9 75%);
    background-size: 200% 100%;
    animation: skeleton-wave 1.5s infinite ease-in-out;
}
@keyframes skeleton-wave {
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
}
</style>

<div class="p-4 bg-white border border-slate-200 rounded-xl space-y-3">
    <div class="h-4 w-1/3 skeleton rounded-md"></div>
    <div class="h-8 w-1/2 skeleton rounded-md"></div>
    <div class="h-3 w-full skeleton rounded-md"></div>
</div>
```

---

### 3.14 Component 20: Journey Branching Landing Portal (`#component-branching-portal`)

#### Purpose
Renders a centered decision portal allowing users to select an initial operational workflow path.

#### Use Cases
- Screen 1 entry portals, creation wizards, and workflow path selection.

#### Anatomy
1. **Portal Container**: Centered layout with generous whitespace.
2. **Journey Choice Cards**: Interactive selection cards for Path 1 and Path 2.
3. **Unmount Handler**: Selection cleanly unmounts alternate path without overlapping forms.

#### Variants
- Dual Path Cards (50/50 split).
- Triple Path Selection Grid.

#### States
- **Default**: Side-by-side choice cards.
- **Selected**: Highlighted brand border (`#0053E5`), active check badge.

#### Behaviours
- Selecting a path cleanly mounts target workspace modules and unmounts alternate forms.

#### Accessibility
- Keyboard accessible cards (`tabindex="0"`, `role="button"`).

#### Design Tokens
- Border Radius: `16px`

#### Dos
- Do keep journey path cards visually distinct with clear iconography.

#### Don'ts
- Don't mix overlapping input fields from multiple journey paths on a single landing screen.

```html
<div class="max-w-3xl mx-auto py-12 px-4 text-center space-y-8">
    <div>
        <h2 class="text-xl font-extrabold text-slate-800">Select Your Starting Workspace</h2>
        <p class="text-xs font-semibold text-slate-500 mt-1">Choose an operational path to launch your initial workflow</p>
    </div>
    <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
        <!-- Journey Path 1 -->
        <button type="button" onclick="showToast('Launching Primary Requirement Workspace...', 'info')" class="p-6 bg-white border-2 border-slate-200 hover:border-brand-primary rounded-2xl shadow-xs hover:shadow-md transition-all group cursor-pointer">
            <div class="w-10 h-10 rounded-xl bg-blue-50 text-brand-primary flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <i data-lucide="file-plus" class="w-5 h-5"></i>
            </div>
            <h3 class="text-sm font-bold text-slate-800">Create New Specification</h3>
            <p class="text-xs text-slate-500 mt-1 leading-relaxed">Start with a clean interactive requirement canvas and rule engine.</p>
        </button>

        <!-- Journey Path 2 -->
        <button type="button" onclick="showToast('Launching Document Import Workspace...', 'info')" class="p-6 bg-white border-2 border-slate-200 hover:border-brand-primary rounded-2xl shadow-xs hover:shadow-md transition-all group cursor-pointer">
            <div class="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <i data-lucide="upload-cloud" class="w-5 h-5"></i>
            </div>
            <h3 class="text-sm font-bold text-slate-800">Import Existing Artifact</h3>
            <p class="text-xs text-slate-500 mt-1 leading-relaxed">Upload existing documentation artifacts for automated parsing.</p>
        </button>
    </div>
</div>
```

---

### 3.15 Component 21: Slide-Over Candidate Basket Drawer (`#component-basket-drawer`)

#### Purpose
Stages selected candidate records and items prior to initiating batch processing or claim workflows.

#### Use Cases
- Commission claim builder, batch action baskets, and staged record approvals.

#### Anatomy
1. **Drawer Container**: Fixed slide-over drawer (`w-96` to `w-112`).
2. **Staged Items List**: List of selected records with remove triggers.
3. **Summary Header**: Item count and cumulative monetary/count totals (`.font-quantitative`).
4. **Primary CTA**: Proceed to batch builder.

#### Variants
- Right Slide-Over Offcanvas.
- Bottom Sticky Basket Bar.

#### States
- **Empty**: Empty state icon and messaging.
- **Staged**: List populated with active items and live total calculations.

#### Behaviours
- Removing an item updates cumulative basket totals dynamically.

#### Accessibility
- Keyboard navigation across basket item removal buttons.

#### Design Tokens
- Border Radius: `12px`
- Primary CTA: Brand primary (`#0053E5`)

#### Dos
- Do display clear monetary symbols and tabular numbers for staged totals.

#### Don'ts
- Don't allow submission of an empty basket drawer.

```html
<div id="basket-drawer" class="fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-white border-l border-slate-200 shadow-2xl transition-transform duration-300 translate-x-full flex flex-col">
    <div class="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
        <div class="flex items-center gap-2">
            <i data-lucide="shopping-bag" class="w-4 h-4 text-brand-primary"></i>
            <h3 class="text-sm font-bold text-slate-800">Staged Candidate Basket</h3>
        </div>
        <button type="button" title="Close Basket" onclick="document.getElementById('basket-drawer').classList.add('translate-x-full')" class="text-slate-400 hover:text-slate-700">
            <i data-lucide="x" class="w-5 h-5"></i>
        </button>
    </div>
    <div class="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
        <div class="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
            <div>
                <p class="font-bold text-slate-800 font-quantitative">Contract #CTR-9042</p>
                <p class="text-slate-400 text-[11px]">Eligible Candidate</p>
            </div>
            <span class="font-bold text-slate-900 font-quantitative">$1,450.00</span>
        </div>
    </div>
    <div class="p-4 border-t border-slate-100 bg-slate-50 space-y-3">
        <div class="flex justify-between items-center text-xs font-bold">
            <span>Cumulative Total:</span>
            <span class="text-base text-brand-primary font-quantitative">$1,450.00</span>
        </div>
        <button type="button" onclick="showToast('Proceeding to batch builder...', 'success')" class="w-full py-2.5 bg-brand-primary text-white text-xs font-bold rounded-xl hover:bg-brand-hover transition-colors shadow-md">
            Proceed To Builder →
        </button>
    </div>
</div>
```

---

## 4. Summary Animation & Token Reference Cheat Sheet

| Keyframe / Class | Duration | Easing Curve | Target Element |
| :--- | :--- | :--- | :--- |
| `dropdownSlideDown` | `0.22s` | `cubic-bezier(0.16, 1, 0.3, 1)` | Profile Dropdown Popover (`#profile-dropdown`) |
| `toastSlideIn` | `0.35s` | `cubic-bezier(0.16, 1, 0.3, 1)` | Toast notification popover entrance (`#toast-container`) |
| `animate-ping` | `1.0s` | `cubic-bezier(0, 0, 0.2, 1) infinite` | Expanding radar ring glow on notification bell (`#F04438`) |
| `animate-spin` | `1.0s` | `linear infinite` | Preloader outer spinner ring (`#page-preloader`) |
| `animate-pulse` | `2.0s` | `cubic-bezier(0.4, 0, 0.6, 1) infinite` | Preloader inner brand icon pulse |
| `shimmerSheen` | `0.65s` | `ease` | Glass light sheen swipe across active menu link & buttons |
| `skeleton-wave` | `1.5s` | `ease-in-out infinite` | Animated wave sheen across `.skeleton` placeholders |
