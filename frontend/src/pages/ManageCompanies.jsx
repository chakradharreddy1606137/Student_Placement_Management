import RecordSheet from '../components/RecordSheet'

const URLS = ['/api/companies']

const ManageCompanies = () => (
  <RecordSheet
    title="Companies"
    noun="company"
    plural="companies"
    urls={URLS}
    nameOf={(c) => c.companyName || 'Company'}
    columns={(c) => [['Company', c.companyName], ['Email', c.user?.email], ['Location', c.location], ['Website', c.website]]}
    details={(c) => [['Contact', c.user?.name], ['Email', c.user?.email], ['Location', c.location], ['Website', c.website], ['About', c.description]]}
  />
)

export default ManageCompanies
