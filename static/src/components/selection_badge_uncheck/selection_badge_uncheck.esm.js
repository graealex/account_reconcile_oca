import {badgesMany2oneField} from "@web/views/fields/badges_many2one/badges_many2one_field";
import {registry} from "@web/core/registry";

// Many2one shown as badges where a click on the selected badge unselects it.
// The core widget (badges_many2one) does that only for fields that are not
// required; here it is always allowed.
export const FieldSelectionBadgeUncheckField = {
    ...badgesMany2oneField,
    extractProps(fieldInfo, dynamicInfo) {
        return {
            ...badgesMany2oneField.extractProps(fieldInfo, dynamicInfo),
            canDeselect: true,
        };
    },
};
registry
    .category("fields")
    .add("selection_badge_uncheck", FieldSelectionBadgeUncheckField);
