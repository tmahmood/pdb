export const TEAM = 1;
export const STAT = 2;
export const ACTN = 4;
export const ENAM = 8;
export const EDAT = 16;
export const NAME = 32;
export const DESG = 64;
export const PRTY = 128;
export const ORGN = 256;
export const COMT = 512;
export const DIVS = 1024;
export const DIST = 1 << 11;
export const UPZL = 1 << 12;
export const THAN = 1 << 13;
export const CICR = 1 << 14;
export const MUNC = 1 << 15;
export const UNIN = 1 << 16;
export const WARD = 1 << 17;
export const AGE_ = 1 << 18;
export const GEND = 1 << 19;
export const PHON = 1 << 20;
export const EMAL = 1 << 21;
export const USER = 1 << 22;
export const INST = 1 << 23;
export const PTID = 1 << 24;
export const EEDT = 1 << 25;

export const TEAM_ROLES = [
    "ROLE_MANAGER", "ROLE_STAGE_1", "ROLE_STAGE_2", 'ROLE_TEAM_NJSJ',
    'ROLE_TEAM_FELLOWSHIP', 'ROLE_TEAM_PARTY_TRAINING', 'ROLE_TEAM_MNE',
];

export const REL_FIELDS = [
    'eventName', 'eventDate', 'designationName',
    'organizationName', 'partyName', 'committeeName',
    'participantId', 'divisionName', 'districtName',
    'upazilaName', 'unionName', 'municipalityName',
    'citycorporationName', 'thanaName',
];
// }}}
//

export const RELATED: any = {
    eventName: 'event.eventName', eventDate: 'event.eventDate', editing_id: null,
    committeeName: 'committee.name', designationName: 'designation.name', organizationName: 'organization.name',
    partyName: 'party.name', participantId: 'id', divisionName: 'division.name',
    districtName: 'district.name', upazilaName: 'upazila.name', unionName: 'union.name',
    municipalityName: 'municipality.name', citycorporationName: 'citycorporation.name', thanaName: 'thana.name',
};

export interface IParticipantListingState {
    actionType: any,
    error?: any,
    errorInfo?: any,
    cityCorps: any,
    currentSelectedRow: any,
    doneLoading: boolean,
    editing: boolean,
    editing_id?: string,
    editing_row?: number,
    filters?: { [id: string]: any },
    hasError: boolean,
    limit: number,
    locations: any,
    municipalities: any,
    pageDetails: any,
    pages: number,
    participants?: any,
    rejected: any,
    rowSelected: boolean,
    selectedRows?: any,
    selectingFilter: boolean,
    showColumns: number,
    thanas: any,
    loading?: boolean,
    tableState?: any,
    reactTableInstance?: any,
    totalItems: number,
    searchString?: string,
    windowHeight?: number,
    windowWidth?: number,
}

export const initialState: IParticipantListingState = {
    actionType: null,
    selectingFilter: false,
    loading: true,
    cityCorps: null,
    currentSelectedRow: null,
    doneLoading: false,
    filters: JSON.parse(localStorage.getItem('filtering')) || {},
    hasError: false,
    limit: localStorage.getItem('pageSize') == null ? 20 : +localStorage.getItem('pageSize'),
    locations: null,
    municipalities: null,
    pageDetails: null,
    pages: 0,
    rejected: {},
    rowSelected: false,
    selectedRows: {'approve': [], 'reject': []},
    showColumns: localStorage.getItem('showColumns') == null ? 33554431 : +localStorage.getItem('showColumns'),
    thanas: null,
    participants: null,
    totalItems: 0,
    editing: false,
    searchString: '',
};

