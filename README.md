# COAST UI

Design system components for COAST, built with [shadcn/ui](https://ui.shadcn.com), React and Tailwind CSS v4. They're coded from the Figma file **COAST**.

**Live demo:** https://jarekniciejewski.github.io/COAST-ui/ (one page per component, e.g. [Date picker](https://jarekniciejewski.github.io/COAST-ui/#/date-picker))

The design tokens and the code use the same names. A designer working in Figma and a developer working in code see identical values (`--primary`, `--ring`, `--success`, …).

## Run it locally

You need [Node.js](https://nodejs.org) 20 or newer.

```bash
git clone https://github.com/jarekniciejewski/COAST-ui.git
cd COAST-ui
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173). Edits to the code show up in the browser right away.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the local showcase page with live reload |
| `npm run build` | Checks the types and builds the site into `dist/` |
| `npm run preview` | Serves the built `dist/` folder locally |

## What's where

| Path | What it is |
|---|---|
| `src/tokens.css` | Design tokens exported from Figma: the **Primitives** collection (raw palette, spacing, radius, type) and the **Theme** collection (shadcn roles such as `primary`, `border`, `ring`) |
| `src/index.css` | Imports Tailwind and the tokens, and adds the shadcn roles that aren't in Figma yet |
| `src/components/ui/button.tsx` | The Button component |
| `src/components/ui/input.tsx` | The Input and InputField components |
| `src/components/ui/checkbox.tsx` | The Checkbox component |
| `src/components/ui/radio.tsx` | The Radio and RadioGroup components |
| `src/components/ui/icon-button.tsx` | The IconButton component (icon-only Button) |
| `src/components/ui/calendar.tsx` | The Calendar component, plus `formatDate` and `parseDate` |
| `src/components/ui/date-picker.tsx` | The DatePicker component (date field + Calendar) |
| `src/components/ui/tabs.tsx` | The Tabs, TabsList, TabsTrigger and TabsContent components |
| `src/components/ui/combobox.tsx` | The Combobox component (select with search, one or several values) |
| `src/components/ui/badge.tsx` | The Badge component |
| `src/components/ui/dot-badge.tsx` | The DotBadge component |
| `src/components/ui/tasklist.tsx` | The TasklistWidget and TaskCard components |
| `src/components/ui/top-navbar.tsx` | The TopNavbar component |
| `src/components/ui/menu-item.tsx` | The MenuItem component (the navbar's items) |
| `src/components/ui/avatar.tsx` | The Avatar and StatusIndicator components |
| `src/components/ui/svitzer-logo.tsx` | The Svitzer logo as a component |
| `src/components/ui/table.tsx` | The Table parts: Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableCheckboxCell, TableFilterButton, TableCellError |
| `src/components/ui/data-table.tsx` | The DataTable component (sorting, filters, selection, pagination, edit mode, states) |
| `src/components/ui/pagination.tsx` | The Pagination component |
| `src/App.tsx`, `src/showcase/` | The showcase you see at the live demo: `App.tsx` has the header, the component menu and the list of pages; `src/showcase/` has one file per component page |
| `components.json` | shadcn/ui settings, so `npx shadcn@latest add …` puts new components in the right place |
| `.github/workflows/deploy.yml` | Builds the project on every push to `main` and publishes it to GitHub Pages |

## Components

### Button

```tsx
import { Button } from "@/components/ui/button"
import { Plus } from "lucide-react"

<Button>Add to cart</Button>
<Button variant="secondary" tone="warning" size="lg">Check stock</Button>
<Button variant="tertiary" tone="destructive" leftIcon={<Plus />}>Remove</Button>
```

| Prop | Values | Default | Figma property |
|---|---|---|---|
| `variant` | `primary` · `secondary` · `tertiary` | `primary` | `style` |
| `tone` | `default` · `success` · `warning` · `destructive` | `default` | `style` suffix (`_success`, `_warning`, `_error` / `_destructive`) |
| `size` | `sm` (32px) · `lg` (40px) | `sm` | `size` |
| `disabled` | boolean | `false` | `state=disable` |
| `leftIcon` / `rightIcon` | any 16px icon | none | `Left Icon` / `Right Icon` |

The browser handles the hover, pressed and focus states (`state=hover`, `active` and `focus` in Figma) on its own.

### Icon Button

Coded from the Figma component **Icon Button**: the square, icon-only version of Button, with the same styles, tones, sizes and states. There's no visible text, so `aria-label` is required.

```tsx
import { IconButton } from "@/components/ui/icon-button"
import { ChevronLeft } from "lucide-react"

<IconButton variant="secondary" aria-label="Previous month">
  <ChevronLeft />
</IconButton>
```

| Prop | Values | Default | Figma property |
|---|---|---|---|
| `variant` · `tone` | same as Button | `primary` · `default` | `style` |
| `size` | `sm` (32 × 32) · `lg` (40 × 40) | `sm` | `size` |
| `disabled` | boolean | `false` | `state=disable` |
| `aria-label` | text, required | none | none |
| children | one 16px icon | none | `Icon` (instance swap) |

### Input

Coded from the Figma component **Svitzer input**. `InputField` is the full component with labels and helper text; `Input` is the bordered field on its own.

```tsx
import { Input, InputField } from "@/components/ui/input"
import { User } from "lucide-react"

<InputField label="Email" placeholder="name@example.com" helperText="We'll send the order confirmation here" />
<InputField label="Email" size="lg" status="error" helperText="Enter a valid email address" />
<Input placeholder="Search cameras" leftIcon={<User />} />
```

| Prop | Values | Default | Figma property |
|---|---|---|---|
| `size` | `sm` (32px) · `md` (36px) · `lg` (40px) | `sm` | `Size` |
| `status` | `default` · `success` · `warning` · `error` | `default` | `State` = Default / Success / Warning / Error |
| `disabled` | boolean | `false` | `State=Disabled` |
| `leftIcon` / `rightIcon` | any 16px icon | none | `Left-icon` / `Right-icon` |
| `label` | text | none | `Label` (InputField only) |
| `topRightLabel` | text | none | `Top Right label` (InputField only) |
| `helperText` | text, gets a status icon when `status` is set | none | `Bottom Left label` (InputField only) |
| `bottomRightLabel` | text | none | `Bottom Right label` (InputField only) |

All other `<input>` attributes (`placeholder`, `value`, `onChange`, `type`, …) work as usual. The browser handles the focus states (`Focus`, `Error_focus`, `Warning_focus`, `Success_focus`) and the `Filled` property: the placeholder shows until someone types. `status="error"` also sets `aria-invalid` for screen readers.

### Checkbox

Coded from the Figma component **Svitzer check box**. It's a native `<input type="checkbox">`, so forms, keyboard and screen readers work as usual.

```tsx
import { Checkbox } from "@/components/ui/checkbox"

<Checkbox label="Send me shift reminders" defaultChecked />
<Checkbox size="md" tone="warning" label="Overtime" message="Needs a manager's approval" />
<Checkbox category="on-watch" label="On Watch" defaultChecked />
```

| Prop | Values | Default | Figma property |
|---|---|---|---|
| `size` | `sm` (16px box) · `md` (20px box) | `sm` | `Size` |
| `tone` | `default` · `warning` · `destructive` | `default` | `Variant` = Primary / Warning / destructive |
| `category` | `on-watch` · `off-watch` · `agency` · `ring-fence` · `fts` · `ppt` · `permanent` · `casual` · `leave` · `temporary` · `annually` | none | `category` (with `tone="default"` only) |
| `checked` / `defaultChecked` | boolean | `false` | `State` = Checked / Unchecked |
| `indeterminate` | boolean | `false` | `State=Indeterminate` |
| `disabled` | boolean | `false` | `State` = Disabled Unchecked / Disabled Checked |
| `label` · `subText` | text | none | `Label` · `Sub text` |
| `message` | text, gets a warning or error icon with `tone="warning"` / `"destructive"` | none | `message` + `warning message` |

The browser handles the hover and focus states (`Hover`, `Focus`, `Checked Focus` in Figma).

### Radio

Coded from the Figma component **Svitzer radio button**. It's a native `<input type="radio">`: give the radios in a group the same `name`, and the browser handles arrow keys, forms and screen readers. `RadioGroup` wraps them so screen readers announce them as one question.

```tsx
import { Radio, RadioGroup } from "@/components/ui/radio"

<RadioGroup aria-label="Shift">
  <Radio name="shift" value="day" label="Day shift" subText="06:00 – 18:00" defaultChecked />
  <Radio name="shift" value="night" label="Night shift" subText="18:00 – 06:00" />
  <Radio name="shift" value="standby" tone="warning" label="Standby" message="Needs a manager's approval" />
</RadioGroup>
```

| Prop | Values | Default | Figma property |
|---|---|---|---|
| `size` | `sm` (16px circle) · `md` (20px circle) | `sm` | `size` |
| `tone` | `default` · `warning` · `destructive` | `default` | `status` |
| `checked` / `defaultChecked` | boolean | `false` | `checked` |
| `disabled` | boolean | `false` | `disabled` (`state` = Inactive / Inactive Pressed) |
| `label` · `subText` | text | none | `label` · `sublabel` |
| `message` | text, gets a warning or error icon with `tone="warning"` / `"destructive"` | none | warning row (`Bottom Left label`) |
| `orientation` | `vertical` · `horizontal` | `vertical` | `RadioGroup` only |

The browser handles the hover, focus and pressed states (`state` = Hover, Focus, Pressed in Figma).

### Date picker

Coded from the Figma components **Svitzer_date_picker** (the calendar) and **Switzer_date_picker_elements** (the date field). `DatePicker` is the field that opens the calendar; `Calendar` works on its own too. People can type a date as dd/mm/yyyy (a range as dd/mm/yyyy - dd/mm/yyyy) or pick one in the calendar; Escape or a click outside closes it.

```tsx
import { DatePicker } from "@/components/ui/date-picker"
import { Calendar, type DateRange } from "@/components/ui/calendar"

<DatePicker label="Departure date" onChange={(date) => console.log(date)} />
<DatePicker mode="range" label="Charter period" numberOfMonths={2} helperText="Vessel time (UTC+1)" />
<DatePicker label="Inspection" size="sm" status="warning" helperText="Falls on a public holiday" />

const [range, setRange] = useState<DateRange>()
<Calendar mode="range" selected={range} onSelect={setRange} />
```

**DatePicker**

| Prop | Values | Default | Figma property |
|---|---|---|---|
| `mode` | `single` · `range` | `single` | Basic calendar / … with date range |
| `value` · `defaultValue` · `onChange` | `Date` (single) or `{ from, to }` (range); `value={null}` for an empty controlled field | none | `Variants` = Inactive / Active |
| `size` | `md` (36px) · `sm` (32px) | `md` | `Size` |
| `status` | `default` · `warning` · `error` | `default` | `State` = Default / Warning / Error |
| `disabled` | boolean | `false` | `State=Disabled` |
| `label` · `topRightLabel` | text | none | `Top left label` · `Top right label` |
| `helperText` | text, gets a warning or error icon when `status` is set | none | `Bottom left label` |
| `bottomRightLabel` | text | none | `Bottom right label` |
| `numberOfMonths` · `showButtons` · `disabledDays` | passed on to the Calendar | `1` · `true` · none | see Calendar |

A typed date that can't be read shows the error state with "Enter a date as dd/mm/yyyy". The browser handles the focus states (`Focus`, `Warning_Focus`, `Error_Focus`).

**Calendar**

| Prop | Values | Default | Figma property |
|---|---|---|---|
| `mode` | `single` · `range` | `single` | `Variants` = Basic calendar / Basic calendar with date range |
| `selected` · `onSelect` | `Date` or `{ from, to }`; controlled when `onSelect` is passed | none | selected day / range |
| `numberOfMonths` | `1` · `2` | `1` | `Variants` = Wide calendar / Wide calendar date range |
| `showButtons` | boolean | `true` | `Buttons` (Clear, Today) |
| `defaultView` | `days` · `years` | `days` | `Variants=year picker` (also opens from the month name) |
| `fromYear` · `toYear` | years shown in the year picker | 100 years back · 20 ahead | none |
| `defaultMonth` · `disabledDays` · `today` | first month shown · days that can't be picked · the date Today uses | none | none |

Day cells use the Button hover and pressed states. Keyboard: arrow keys move a day or a week, Page Up / Page Down a month, Home / End to the start or end of the week. The year list scrolls, with the Figma Scrollbar's colours.

### Tabs

Coded from the Figma components **Svitzer Tabs** and **Svitzer Tabs / Tab item**. Same API shape as shadcn/ui Tabs, without the Radix dependency: `Tabs` holds the selected value, `TabsList` the row of `TabsTrigger`s, and each `TabsContent` shows when its tab is selected. Arrow keys, Home and End move between tabs.

```tsx
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { TriangleAlert } from "lucide-react"

<Tabs defaultValue="all" variant="lifted">
  <TabsList aria-label="Crew list">
    <TabsTrigger value="all">All</TabsTrigger>
    <TabsTrigger value="crew">Crew</TabsTrigger>
    <TabsTrigger value="leave" tone="warning" icon={<TriangleAlert />}>Leave</TabsTrigger>
  </TabsList>
  <TabsContent value="all">…</TabsContent>
  <TabsContent value="crew">…</TabsContent>
  <TabsContent value="leave">…</TabsContent>
</Tabs>
```

| Prop | On | Values | Default | Figma property |
|---|---|---|---|---|
| `variant` | `Tabs` | `boxed` · `bordered` · `lifted` | `lifted` | Svitzer Tabs `Property 1` |
| `size` | `Tabs` | `sm` (28px) · `md` (30px) · `lg` (32px) | `md` | Tab item `size` |
| `value` · `defaultValue` · `onValueChange` | `Tabs` | the selected tab's `value`; controlled with `value` | none | `State=Active` |
| `value` | `TabsTrigger`, `TabsContent` | any string, matching between the two | required | none |
| `tone` | `TabsTrigger` | `default` · `warning` · `error` | `default` | `State` = warning … / error … |
| `icon` | `TabsTrigger` | any icon, sized by the tab | none | `Has Icon` + icon swap |
| `disabled` | `TabsTrigger` | boolean | `false` | `State=disabled` |

The browser handles the hover and focus states (`State` = Hover, Focus). Lifted tabs draw the Figma `.Tab / Corner` curves under the selected, hovered or focused tab.

### Combobox

Coded from the Figma components **Switzer_combobox** (the field) and **Svitzer_combobox_open** (the open list). A select with a search box: click it or press the down arrow, type to filter, and pick with Enter. With `multiple`, picked values show as removable `Badge`s and Backspace in an empty search removes the last one. The search box is the COAST `Input`.

```tsx
import { Combobox } from "@/components/ui/combobox"

const operations = [
  { value: "rotterdam", label: "Rotterdam", description: "Netherlands · 11 tugs" },
  { value: "antwerp", label: "Antwerp", description: "Belgium · 7 tugs" },
]

<Combobox label="Operation" options={operations} placeholder="Select operation" onValueChange={(v) => console.log(v)} />
<Combobox multiple label="Vessel types" options={types} defaultValue={["harbour"]} size="sm" />
<Combobox label="Operation" options={operations} status="warning" helperText="This operation has no open shifts" />
```

| Prop | Values | Default | Figma property |
|---|---|---|---|
| `options` | `{ value, label, description?, disabled? }[]` | required | the option list (`description` = the hidden option sub-label) |
| `multiple` | boolean | `false` | `Show Badges` (badge1–4) |
| `value` · `defaultValue` · `onValueChange` | a value (or `null` when controlled and empty), or a list with `multiple` | none | `Variants` = Inactive / Active |
| `size` | `md` (36px) · `sm` (32px) | `md` | `Size` |
| `status` | `default` · `warning` · `error` | `default` | `State` = default / warning / error |
| `disabled` | boolean | `false` | `State=disabled` |
| `label` · `topRightLabel` | text | none | `Label` · `Top right label` |
| `helperText` | text, gets a warning or error icon when `status` is set | none | `Bottom Left label` + `Bottom left icon` |
| `bottomRightLabel` | text | none | `Bottom right label` |
| `placeholder` · `searchPlaceholder` · `emptyText` | text | `Select` · `Search` · `No matches` | `{text}` · the search box placeholder |
| `clearable` | boolean | `true` | the "Clear selection" row |
| `leftIcon` | any 16px icon | none | `Left-icon` |

The browser handles the hover and focus states (`hover`, `focus`, `warning_hover`, `error_focus`, …); the focus ring also shows while the list is open.

### Badge

Coded from the Figma component **Svitzer Badge**. A short label for a status or a picked value. The label stays dark in every style; the outline and the icons take the style colour. A badge with `onRemove` gets the x button and reacts to hover and focus (Figma `Status` = Hover / Focus).

```tsx
import { Badge } from "@/components/ui/badge"
import { Star } from "lucide-react"

<Badge>Rotterdam</Badge>
<Badge variant="warning" icon={<Star />}>Expiring</Badge>
<Badge size="sm" onRemove={() => removeFilter("night-watch")}>Night watch</Badge>
```

| Prop | Values | Default | Figma property |
|---|---|---|---|
| `variant` | `primary` · `warning` · `destructive` · `canceled` · `success` | `primary` | `Style` |
| `size` | `sm` (20px) · `md` (22px) · `lg` (26px) | `md` | `Size` |
| `icon` | any icon, sized 8 / 10 / 12px by the badge | none | `Left Icon` + icon swap |
| `avatar` | an `<img>` or initials, shown as a 12px circle | none | `Avatar` |
| `onRemove` | function; shows the x button | none | `Closable` |
| `removeLabel` | screen-reader name of the x button | "Remove" + the label | none |

### Dot badge

Coded from the Figma component **Dot Badge**: an 8px dot in the style colour, with an optional label (XS/Medium, `muted-foreground`). On its own it marks something new, e.g. on an icon button; give that button a name that says so, since the dot is hidden from screen readers.

```tsx
import { DotBadge } from "@/components/ui/dot-badge"

<DotBadge variant="success">Available</DotBadge>
<DotBadge variant="destructive" />
```

| Prop | Values | Default | Figma property |
|---|---|---|---|
| `variant` | `primary` · `secondary` · `info` · `success` · `warning` · `destructive` | `primary` | `Style` |
| children | label text, or nothing for a dot on its own | none | `label` |

### Tasklist

Coded from the Figma components **Tasklist Widget update** (the panel) and **Tasklist_box _update** (one task). The panel docks on the right of a full-height row and collapses to its bell tab. It's built from the COAST `Tabs` (Filters / View all), `Input` (search), `Combobox` (Operations, Types), `Button` (Clear all filters) and `DotBadge` (new tasks on the bell), and filters the tasks itself.

```tsx
import { TasklistWidget, type Task } from "@/components/ui/tasklist"

const tasks: Task[] = [
  { id: "1", title: "Sick leave · Lars Jensen", kind: "absence", subtype: "Sick leave", status: "Awaiting approval", operation: "Rotterdam" },
  { id: "2", title: "Cover for Svitzer Mars", kind: "replacement", subtype: "Shift cover", operation: "Rotterdam" },
]

<div className="flex h-screen">
  <main className="flex-1">…</main>
  <TasklistWidget tasks={tasks} newCount={3} onTaskSelect={(t) => openTask(t.id)} onViewAll={() => navigate("/tasks")} />
</div>
```

| Prop | Values | Default | Figma property |
|---|---|---|---|
| `tasks` | `{ id, title, kind, subtype, status?, operation? }[]`; `kind` is `absence` · `replacement` · `extra-data` | required | Tasklist_box `Type` |
| `open` · `defaultOpen` · `onOpenChange` | boolean | open | `State` = Expanded / collapsed |
| `title` | text; the number of tasks shown is added after it | `My tasks` | "My tasks (154)" |
| `onTaskSelect` | called with the picked task | none | none |
| `onViewAll` | called by the "View all" tab | none | the View all tab |
| `newCount` | number; the bell gets a red dot when above 0 | `0` | Dot Badge on the bell |
| `showDetails` | show the type icon and status on every card | `false` | the hidden icon and Status |
| `operations` | choices for the Operations filter | the operations in `tasks` | none |

`TaskCard` is exported too, for a task on its own: `<TaskCard task={task} showDetails onClick={…} />`. The list's scrollbar is a styled native one with the Figma Scrollbar's colours.

### Top Navbar

Coded from the Figma component **Top Navbar** (Theme = Dark): a 60px navy bar with the Svitzer logo on the left, then the menu items and the user's avatar on the right. It's built from `SvitzerLogo`, `MenuItem` and `Avatar`. It narrows with the space it gets (container queries, so it works in a side panel too): the gaps tighten, then the labels hide and only the icons stay (with their names for screen readers), and below 560px the items move into a menu behind a button.

```tsx
import { CalendarX, UsersRound } from "lucide-react"
import { Avatar } from "@/components/ui/avatar"
import { TopNavbar } from "@/components/ui/top-navbar"

<TopNavbar
  items={[
    { id: "absence", label: "Absence Management", icon: <CalendarX strokeWidth={1.5} /> },
    { id: "crew", label: "Crew", icon: <UsersRound strokeWidth={1.5} />, href: "/crew" },
  ]}
  value={section}
  onValueChange={setSection}
  account={<Avatar variant="navbar" alt="Viktor Berg" />}
/>
```

| Prop | Values | Default | Figma |
|---|---|---|---|
| `items` | `{ id, label, icon?, href? }[]`; with `href` an item is a link | required | the Menu Items in the Row |
| `value` · `defaultValue` · `onValueChange` | the selected item's id | none | Menu Item `State` = Selected |
| `logo` · `logoHref` · `onLogoClick` | a node, a URL, a click handler | `<SvitzerLogo />`, `/` | Svitzer Logo |
| `account` | any node, e.g. an Avatar or your account menu | none | the Avatar on the right |
| `menuLabel` | name of the menu button on narrow screens | `Menu` | none |

**MenuItem** (Figma **Menu Item**): 36px, 22px icon, SM/Medium. `<MenuItem icon={<CalendarDays />} selected>Roster</MenuItem>`. Props: `icon`, `selected` (sets `aria-current="page"`), `surface` = `light` (dark text, the Figma default) or `dark` (white text, as in the navbar), and `href` to make it a link. Hover is real (`opacity/secondary/20`); Selected is `secondary` with white text.

**Avatar** (Figma **Avatar** and **Modifier / Indicator**):

| Prop | Values | Default | Figma property |
|---|---|---|---|
| `shape` | `circle` · `rounded` | `circle` | `Shape` |
| `src` · `initials` | a photo URL, or up to two letters; with neither, the user icon | icon | `Type` = Image / Placeholder Initials / Placeholder Icon |
| `alt` | the person's name (the status is added to it) | none | none |
| `ring` | boolean | `false` | `Ring` |
| `status` | `online` · `away` · `busy` · `offline` | none | `Indicator` + Modifier / Indicator `Type` |
| `variant` | `default` (32px) · `navbar` (34px, dark fill, white ring) | `default` | the Avatar in the Top Navbar |

`StatusIndicator` is exported too, for a status dot on its own: `<StatusIndicator status="busy" />`. `SvitzerLogo` takes the text colour, so it's navy on light screens and white in the navbar.

### Table

Coded from the Figma page **table**: the components **Table header cell**, **Table cell**, **Table header row**, **Table row** and **Pagination test**, plus the documented behaviour (toolbar, column filters, sorting, sticky header, selection, edit mode, errors, no results, progress, pagination).

`DataTable` does it all from a list of columns. It sorts, filters and pages the rows you give it; the first sortable column is sorted ascending to start with.

```tsx
import { Badge } from "@/components/ui/badge"
import { DataTable, type DataTableColumn } from "@/components/ui/data-table"

const columns: DataTableColumn<Crew>[] = [
  { id: "crew", header: "Crews", value: (r) => r.crew, filter: "search", emphasis: (r) => r.unread },
  { id: "operation", header: "Operations", value: (r) => r.operation, filter: "select" },
  { id: "status", header: "Status", value: (r) => r.status, filter: "select",
    cell: (r) => <Badge size="sm" variant="warning">{r.status}</Badge> },
]

<DataTable caption="Crews" columns={columns} rows={crews} getRowId={(r) => r.id} selectable editable maxHeight={480} />
```

| Prop | Values | Default | Figma |
|---|---|---|---|
| `columns` | `{ id, header, value, cell?, sortable?, filter?, filterOptions?, emphasis? }[]` | required | header cells and cells |
| `rows` · `getRowId` · `caption` | your data, a stable id, the table's name for screen readers | required | none |
| `selectable` · `selected` · `onSelectedChange` | row checkboxes, select-all for the page | off | checkbox in header and cells, Selected state |
| `defaultSort` · `onSortChange` | `{ column, direction: "ascending" \| "descending" }` | first column, ascending | Sorting_table arrows |
| `onFiltersChange` | called with `{ [columnId]: text \| values[] }` | none | column filters |
| `pagination` | `bottom` · `both` · `none` | `bottom` | Table footer; "both" also in the toolbar for long tables |
| `pageSizeOptions` · `defaultPageSize` · `onPageChange` | numbers | `[10, 20, 50]` | Rows per page |
| `paginationSize` · `headerSize` | `sm` / `lg` | `sm` / `lg` | Pagination `size`, header cell `Size` L / S |
| `maxHeight` | px or CSS length; keeps the header in view | none | sticky header |
| `loading` | shows the progress spinner over the rows | `false` | progress indication |
| `error` · `onRetry` | `true` or your message; Retry button | `false` | content could not be loaded (table) |
| `emptyText` | text | "No matching results to display" | no matching results |
| `onExport` · `editable` · `toolbar` | Export button, Edit table, your own actions | none | toolbar area |

Below 720px of width, Export and Edit table move under a "More actions" button. Long column names are cut with "…" and show in full as a tooltip.

The parts can also be used on their own, shadcn style: `Table`, `TableHeader`, `TableBody`, `TableRow` (`selected`), `TableHead` (`size`, `sort`, `onSort`, `action`), `TableCheckboxCell` (`head`), `TableFilterButton` (`column`, `active`), `TableCell` (`emphasis`) and `TableCellError`.

**Pagination** (Figma **Pagination test**): `<Pagination page={2} pageCount={4} onPageChange={setPage} pageSize={10} onPageSizeChange={setSize} size="sm" />`. Leave out `onPageSizeChange` to hide "Rows per page". Long ranges collapse to `1 … 4 5 6 … 20`.

## Using the components in another project

1. Set up shadcn/ui there (`npx shadcn@latest init -t vite` for a new Vite project).
2. Copy `src/tokens.css` into its `src/` folder and add `@import "./tokens.css";` right below `@import "tailwindcss";` in its `index.css`. Then remove from its `:root` block the variables `tokens.css` now defines: `--background`, `--foreground`, `--primary`, `--primary-foreground`, `--secondary`, `--card`, `--card-foreground`, `--popover`, `--popover-foreground`, `--accent`, `--accent-foreground`, `--border`, `--input`, `--muted`, `--muted-foreground`, `--ring`, `--destructive`, `--radius`.
3. Run `npx shadcn@latest add button input`, then replace the generated `src/components/ui/button.tsx` and `src/components/ui/input.tsx` with the ones from this repo, and copy `src/components/ui/checkbox.tsx`, `radio.tsx`, `icon-button.tsx`, `calendar.tsx`, `date-picker.tsx`, `tabs.tsx`, `combobox.tsx`, `badge.tsx`, `dot-badge.tsx`, `tasklist.tsx`, `avatar.tsx`, `menu-item.tsx`, `svitzer-logo.tsx`, `top-navbar.tsx`, `table.tsx`, `pagination.tsx` and `data-table.tsx` as is (the combobox needs `badge.tsx` and `input.tsx`; the tasklist needs tabs, input, combobox, button and dot-badge; the top navbar needs menu-item and svitzer-logo, and usually avatar; pagination needs button; the data table needs table, pagination, button, icon-button, checkbox and input) (the date picker needs `button.tsx` and `icon-button.tsx`; it doesn't use `react-day-picker`). The Checkbox and Radio also need the composed shadows (`--checkbox-shadow`, `--focus-shadow-sm`), the Combobox `--dropdown-shadow` and the Tasklist `--panel-shadow`, from this repo's `src/index.css`.

## Notes

- **Theme:** only a light theme exists so far. The token names don't depend on the theme, so adding a dark mode later won't require changes to the components.
- **Opacity values:** Figma stores opacity as percentages (`50`) and CSS needs fractions (`0.5`). `tokens.css` already uses the CSS form.
- **`secondary` is a colour, not a surface:** in COAST `--secondary` is the blue used for picked dates (`#006DB4`), not shadcn's light grey surface, and `--accent-foreground` is near-black (`#16100F`). Both come from Figma.
- **`red-700` override:** `--color-red-700` is the brand red (`#DB0000`) and replaces Tailwind's default `red-700`.
- **Naming differs from stock shadcn:** this Button uses `variant` + `tone` instead of shadcn's `default` / `outline` / `ghost` variants. Other shadcn components that call `buttonVariants({ variant: "outline" })` or `"ghost"` (for example Alert Dialog, Calendar, Pagination) need to be changed to `secondary` / `tertiary` when you add them.
