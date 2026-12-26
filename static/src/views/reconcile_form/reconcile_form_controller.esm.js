import {FetchRecordError} from "@web/model/relational_model/errors";
import {FormController} from "@web/views/form/form_controller";
import {render} from "@web/owl2/utils";
import {useService} from "@web/core/utils/hooks";
import {useViewButtons} from "@web/views/view_button/view_button_hook";

export class ReconcileFormController extends FormController {
    setup() {
        super.setup(...arguments);
        this.env.exposeController(this);
        this.orm = useService("orm");
        useViewButtons(this.rootRef, {
            reload: this.reloadFormController.bind(this),
            beforeExecuteAction: this.beforeExecuteActionButton.bind(this),
            afterExecuteAction: this.afterExecuteActionButton.bind(this),
        });
    }
    displayName() {
        return this.env.config.getDisplayName();
    }
    async reloadFormController() {
        const wasReconciled = this.model.root.data.is_reconciled;
        const previousReviewState = this.model.root.data.review_state;
        const journalId = this.model.root.data.journal_id;
        var forceRefresh = false;
        try {
            await this.model.root.load();
        } catch (e) {
            // If the record is not found, we need to reload the parent controller
            if (e instanceof FetchRecordError) {
                forceRefresh = true;
            } else {
                throw e;
            }
        }
        const parentController = this.env.parentController;
        const isReconciled = this.model.root.data.is_reconciled;
        const justReconciled = !wasReconciled && isReconciled;
        // The list on the left shows a "To check" badge per line, so it also
        // has to follow a change of the review state.
        const reviewChanged = previousReviewState !== this.model.root.data.review_state;
        if (parentController && (forceRefresh || justReconciled || reviewChanged)) {
            // We will update the parent controller every time we reload the form.
            await parentController.model.root.load();
            render(parentController, true);
            if (journalId && justReconciled) {
                // This only happens when we press the reconcile button for showing rainbow man
                // Should not affect if we are in the reconcile view
                const message = await this.orm.call(
                    "account.journal",
                    "get_rainbowman_message",
                    [[journalId.id]]
                );
                if (message) {
                    parentController.setRainbowMan(message);
                }
            }
            // Refreshing
            await parentController.selectRecord();
        }
    }
}
