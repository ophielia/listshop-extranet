---
sessionId: session-261216-070822-150e
---

# Requirements

### Overview & Goals
The goal is to implement the frontend changes for `LS-2677`, which involves integrating the `AssignLayoutCategory` tag operation into the administrative tools. This includes updating `TagService` for bulk operations and adding the UI to `TagToolComponent` and `TagEditComponent` to allow administrators to assign tags to layout categories efficiently.

### Scope
- **In Scope**:
    - Adding bulk assignment method to `TagService`.
    - Improving `LayoutCategorySelectComponent` for better integration (emitting objects, naming consistency).
    - Adding layout category assignment UI to `TagToolComponent`.
    - Updating `TagEditComponent` to use the new bulk assignment service.

- **Out of Scope**:
    - Backend changes (already handled in `LS-2675`).
    - Changes to other tag operations or UI components not mentioned.

# Technical Design

### Current Implementation
- `TagService` handles bulk tag operations using `ITagOperationPut` but lacks `AssignLayoutCategory`.
- `LayoutCategorySelectComponent` (created in `LS-2676`) emits only the ID and has a naming mismatch with `TagEditComponent`'s expected `cancel` output.
- `TagToolComponent` has various bulk actions but no layout category assignment.
- `TagEditComponent` uses an older, non-bulk method from `LayoutService`.

### Proposed Changes
- **Service Updates**:
    - `src/app/shared/services/tag.service.ts`: Add `assignDefaultLayoutCategoryToTags(tagIds, layoutCategoryId)`.
- **Component Improvements**:
    - `src/app/tag-management/layout-category-select/layout-category-select.component.ts`: 
        - Change `categorySelected` output to emit `ILayoutCategory`.
        - Rename `cancelSelect` output to `cancel`.
- **UI Integration**:
    - `src/app/tag-management/tag-tool/tag-tool.component.ts`: Add logic for layout category selection and assignment.
    - `src/app/tag-management/tag-tool/tag-tool.component.html`: Add "Assign Layout Category" action and selection panel.
    - `src/app/tag-management/tag-edit/tag-edit.component.ts`: Update `assignToCategory` to use `TagService.assignDefaultLayoutCategoryToTags`.

### File Structure
No new files, but the following files will be modified:
- `src/app/shared/services/tag.service.ts`
- `src/app/tag-management/layout-category-select/layout-category-select.component.ts`
- `src/app/tag-management/tag-tool/tag-tool.component.ts`
- `src/app/tag-management/tag-tool/tag-tool.component.html`
- `src/app/tag-management/tag-edit/tag-edit.component.ts`

# Testing

### Validation Approach
Verification will involve performing layout category assignments in both `TagTool` (bulk) and `TagEdit` (single) and verifying the API calls and UI updates.

### Key Scenarios
- **Bulk Assignment**: Select multiple tags in Tag Tool, choose a layout category, and confirm assignment.
- **Single Assignment**: Edit a tag, change its layout category using the new selector.
- **UI Consistency**: Ensure the autocomplete and panels behave correctly and match the style of existing category selectors.

# Delivery Steps

### ✓ Step 1: Update TagService and LayoutCategorySelectComponent
Enhance the service and component for better integration.

- Add `assignDefaultLayoutCategoryToTags` method to `TagService`.
- Update `LayoutCategorySelectComponent` to emit the full `ILayoutCategory` object.
- Rename `cancelSelect` to `cancel` in `LayoutCategorySelectComponent` to match template expectations.

### ✓ Step 2: Implement Layout Category Assignment in TagToolComponent
Add the bulk assignment feature to the Tag Tool.

- Add `showLayoutCategoryList` and related logic to `TagToolComponent.ts`.
- Update `TagToolComponent.html` to include the "Assign Layout Category" link and the selection panel.

### ✓ Step 3: Update TagEditComponent and Finalize
Update the tag edit view to use the new service method and ensure full compatibility.

- Update `TagEditComponent.ts` to use `TagService.assignDefaultLayoutCategoryToTags`.
- Verify the integration in both components.
