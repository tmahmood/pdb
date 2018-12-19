export const GENDER = [
    {label: "Male", value: "Male"},
    {label: "Female", value: "Female"},
    {label: "Other", value: "Other"},
    {label: "Refused", value: "Refused"}
];

export const ADMINISTRATION = [
    {label: "Municipality", value: "Municipality"},
    {label: "City Corporation", value: "CityCorp"},
];


export const SHOW_DIV = 1;
export const SHOW_DIS = 2;
export const SHOW_UPZ = 4;
export const SHOW_UNI = 8;
export const SHOW_MUN = 16;
export const SHOW_CCP = 32;
export const SHOW_THA = 64;
export const SHOW_WRD = 128;
export const SHOW_ADM = 256;
export const SHOW_INS = 512;

export const SHOW_VALS = [
    [SHOW_DIV, 'Division'],
    [SHOW_DIS, 'District'],
    [SHOW_UPZ, 'Upazila'],
    [SHOW_UNI, 'Union'],
    [SHOW_MUN, 'Municipality'],
    [SHOW_CCP, 'City Corporation'],
    [SHOW_THA, 'Thana'],
    [SHOW_WRD, 'Ward'],
    [SHOW_ADM, 'Administration'],
    [SHOW_INS, 'Institute'],
];

export const DEFAULT: any = SHOW_DIV | SHOW_DIS;
export const DEF_UPZ: any = DEFAULT | SHOW_UPZ;

