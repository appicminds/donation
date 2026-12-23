import * as migration_20261122_193752_initial from './20261122_193752_initial';
import * as migration_20261123_021849_visitor_submissions from './20261123_021849_visitor_submissions';
import * as migration_20261123_091446_payments from './20261123_091446_payments';
import * as migration_20261123_091637_payments_iphash from './20261123_091637_payments_iphash';
import * as migration_20261123_112840_reporting_fx from './20261123_112840_reporting_fx';
import * as migration_20261123_121653_donor_accounts from './20261123_121653_donor_accounts';
import * as migration_20261123_181031_media_storage_fields from './20261123_181031_media_storage_fields';
import * as migration_20261124_175115_donor_codes_passwords from './20261124_175115_donor_codes_passwords';
import * as migration_20261210_180617_webmail from './20261210_180617_webmail';
import * as migration_20261212_195204_staff_invites from './20261212_195204_staff_invites';
import * as migration_20261220_060505_client_copy from './20261220_060505_client_copy';
import * as migration_20261220_181853_live_preview_autosave from './20261220_181853_live_preview_autosave';
import * as migration_20261221_024102_impact_section from './20261221_024102_impact_section';
import * as migration_20261221_024200_initiatives_content from './20261221_024200_initiatives_content';
import * as migration_20261222_201104_local_currencies from './20261222_201104_local_currencies';
import * as migration_20261223_093704_recurring_giving from './20261223_093704_recurring_giving';
import * as migration_20261223_100952_contribution_purpose from './20261223_100952_contribution_purpose';
import * as migration_20261223_110000_build_assets from './20261223_110000_build_assets';

export const migrations = [
  {
    up: migration_20261122_193752_initial.up,
    down: migration_20261122_193752_initial.down,
    name: '20261122_193752_initial',
  },
  {
    up: migration_20261123_021849_visitor_submissions.up,
    down: migration_20261123_021849_visitor_submissions.down,
    name: '20261123_021849_visitor_submissions',
  },
  {
    up: migration_20261123_091446_payments.up,
    down: migration_20261123_091446_payments.down,
    name: '20261123_091446_payments',
  },
  {
    up: migration_20261123_091637_payments_iphash.up,
    down: migration_20261123_091637_payments_iphash.down,
    name: '20261123_091637_payments_iphash',
  },
  {
    up: migration_20261123_112840_reporting_fx.up,
    down: migration_20261123_112840_reporting_fx.down,
    name: '20261123_112840_reporting_fx',
  },
  {
    up: migration_20261123_121653_donor_accounts.up,
    down: migration_20261123_121653_donor_accounts.down,
    name: '20261123_121653_donor_accounts',
  },
  {
    up: migration_20261123_181031_media_storage_fields.up,
    down: migration_20261123_181031_media_storage_fields.down,
    name: '20261123_181031_media_storage_fields',
  },
  {
    up: migration_20261124_175115_donor_codes_passwords.up,
    down: migration_20261124_175115_donor_codes_passwords.down,
    name: '20261124_175115_donor_codes_passwords',
  },
  {
    up: migration_20261210_180617_webmail.up,
    down: migration_20261210_180617_webmail.down,
    name: '20261210_180617_webmail',
  },
  {
    up: migration_20261212_195204_staff_invites.up,
    down: migration_20261212_195204_staff_invites.down,
    name: '20261212_195204_staff_invites',
  },
  {
    up: migration_20261220_060505_client_copy.up,
    down: migration_20261220_060505_client_copy.down,
    name: '20261220_060505_client_copy',
  },
  {
    up: migration_20261220_181853_live_preview_autosave.up,
    down: migration_20261220_181853_live_preview_autosave.down,
    name: '20261220_181853_live_preview_autosave',
  },
  {
    up: migration_20261221_024102_impact_section.up,
    down: migration_20261221_024102_impact_section.down,
    name: '20261221_024102_impact_section',
  },
  {
    up: migration_20261221_024200_initiatives_content.up,
    down: migration_20261221_024200_initiatives_content.down,
    name: '20261221_024200_initiatives_content',
  },
  {
    up: migration_20261222_201104_local_currencies.up,
    down: migration_20261222_201104_local_currencies.down,
    name: '20261222_201104_local_currencies',
  },
  {
    up: migration_20261223_093704_recurring_giving.up,
    down: migration_20261223_093704_recurring_giving.down,
    name: '20261223_093704_recurring_giving',
  },
  {
    up: migration_20261223_100952_contribution_purpose.up,
    down: migration_20261223_100952_contribution_purpose.down,
    name: '20261223_100952_contribution_purpose',
  },
  {
    up: migration_20261223_110000_build_assets.up,
    down: migration_20261223_110000_build_assets.down,
    name: '20261223_110000_build_assets',
  },
];
