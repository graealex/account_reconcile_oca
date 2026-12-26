# Copyright 2025 Dixmit
# License AGPL-3.0 or later (https://www.gnu.org/licenses/agpl).
from odoo.tests import no_retry, tagged

from odoo.addons.web.tests.test_js import HootCommon, unit_test_error_checker


@tagged("post_install", "-at_install")
class TestAccountReconcileOCAJS(HootCommon):
    """Run the JS unit tests of this module in the browser.

    In Odoo 20 ``WebSuite`` runs once per module (``CrossModule``), so it can
    no longer be subclassed to run the tests of a single module.
    """

    @no_retry
    def test_automation_oca(self):
        module = "account_reconcile_oca"
        addons = self._get_addons_from_asset_bundle("web.assets_unit_tests")
        self.assertIn(module, addons)
        filters = self._get_hoot_filters(addons, [module])
        self.assertTrue(filters)
        self.browser_js(
            f"/web/tests?&headless&loglevel=2&preset=desktop&timeout=15000{filters}",
            "",
            "",
            login="admin",
            timeout=1800,
            success_signal="[HOOT] Test suite succeeded",
            error_checker=unit_test_error_checker,
        )
