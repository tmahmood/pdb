import {React} from 'react';
import {shallow} from 'enzyme';
import NewEntryForm from '../src/main/js/components/NewEntryForm';

const state = {
    userDetails: null,
    apiLinks: {
        logout: "/logout",
        userDetails: "/pdb/user",
        participantEdit: "/pdb/edit/",
        pendingParticipants: "/pdb/api/participants/pending",
        listing: "/pdb/api/participants/byrole",
        saveParticipant: "/pdb/api/participants/save",
        allDivisions: "/location/api/divisions/all",
        cityCorporations: "/location/api/citycorporations/withdivision",
        committee: "/pdb/api/committees",
        parties: "/pdb/api/parties",
        partiesWithOrgs: "/pdb/api/parties/withOrgs",
        orgs: "/pdb/api/parties/organizations",
        designations: "/pdb/api/designations",
        teams: "/api/teams",
        updateApprovalStatus: "/pdb/api/approvals/update",
        approvals: "/pdb/api/approvals",
        divisions: "/location/api/divisions",
        districts: "/location/api/districts",
        municipalities: '/location/api/municipalities',
        organizationUrl: '/pdb/api/parties/__party_id__/organizations',
        districtUrl: "/location/api/divisions/__division_id__/districts",
        upazilaUrl: "/location/api/districts/__district_id__/upazilas",
        municipalityUrl: "/location/api/districts/__district_id__/municipalities",
        cityCorpsUrl: '/location/api/divisions/__division_id__/citycorporations',
        unions: '/location/api/unions/',
        unionUrl: '/location/api/upazilas/__upazila_id__/unions',
        thanaUrl: '/location/api/districts/__district_id__/thanas',
        thanas: '/location/api/thanas',
        participantDelete: '/pdb/api/participants/',
        participantCreate: '/pdb/create',
        requiredConditions: '/pdb/api/requiredConditions/',
};

test('NewEntryForm tests', () => {
  // Render a checkbox with label in the document
  const inputform = shallow(<NewEntryForm state=state /> );
});
