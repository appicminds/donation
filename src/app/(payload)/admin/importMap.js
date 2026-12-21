import { StatusCell as StatusCell_616382b01f5760c5e64965d655a4ec2c } from '../../../payload/components/StatusCell'
import { TOTPField as TOTPField_4eaf6cb33cfb75be01716613e3c9a512 } from 'payload-totp/rsc'
import { AdminIcon as AdminIcon_5011c8faecac8bf73c262c4557189756 } from '../../../payload/components/Graphics'
import { AdminLogo as AdminLogo_5011c8faecac8bf73c262c4557189756 } from '../../../payload/components/Graphics'
import { LoginFooter as LoginFooter_7a6ab849d21a66b4c41bcc08a4eaba69 } from '../../../payload/components/LoginExtras'
import { FinanceNavLink as FinanceNavLink_55aeb57b44084b5b0de6cfe9821c4eae } from '../../../payload/components/FinanceNavLink'
import { LoginIntro as LoginIntro_7a6ab849d21a66b4c41bcc08a4eaba69 } from '../../../payload/components/LoginExtras'
import { TOTPProvider as TOTPProvider_4eaf6cb33cfb75be01716613e3c9a512 } from 'payload-totp/rsc'
import { TOTPSetup as TOTPSetup_4eaf6cb33cfb75be01716613e3c9a512 } from 'payload-totp/rsc'
import { TOTPVerify as TOTPVerify_4eaf6cb33cfb75be01716613e3c9a512 } from 'payload-totp/rsc'
import { Dashboard as Dashboard_344e9ce31d29a574c54ec7c7deeaabb2 } from '../../../payload/views/dashboard/Dashboard'
import { FinanceDashboard as FinanceDashboard_8b54359cf20f6fbd1bbe78dbb7ca60a4 } from '../../../payload/views/FinanceDashboard'
import { CollectionCards as CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1 } from '@payloadcms/next/rsc'

/** @type import('payload').ImportMap */
export const importMap = {
  "/payload/components/StatusCell#StatusCell": StatusCell_616382b01f5760c5e64965d655a4ec2c,
  "payload-totp/rsc#TOTPField": TOTPField_4eaf6cb33cfb75be01716613e3c9a512,
  "/payload/components/Graphics#AdminIcon": AdminIcon_5011c8faecac8bf73c262c4557189756,
  "/payload/components/Graphics#AdminLogo": AdminLogo_5011c8faecac8bf73c262c4557189756,
  "/payload/components/LoginExtras#LoginFooter": LoginFooter_7a6ab849d21a66b4c41bcc08a4eaba69,
  "/payload/components/FinanceNavLink#FinanceNavLink": FinanceNavLink_55aeb57b44084b5b0de6cfe9821c4eae,
  "/payload/components/LoginExtras#LoginIntro": LoginIntro_7a6ab849d21a66b4c41bcc08a4eaba69,
  "payload-totp/rsc#TOTPProvider": TOTPProvider_4eaf6cb33cfb75be01716613e3c9a512,
  "payload-totp/rsc#TOTPSetup": TOTPSetup_4eaf6cb33cfb75be01716613e3c9a512,
  "payload-totp/rsc#TOTPVerify": TOTPVerify_4eaf6cb33cfb75be01716613e3c9a512,
  "/payload/views/dashboard/Dashboard#Dashboard": Dashboard_344e9ce31d29a574c54ec7c7deeaabb2,
  "/payload/views/FinanceDashboard#FinanceDashboard": FinanceDashboard_8b54359cf20f6fbd1bbe78dbb7ca60a4,
  "@payloadcms/next/rsc#CollectionCards": CollectionCards_f9c02e79a4aed9a3924487c0cd4cafb1
}
