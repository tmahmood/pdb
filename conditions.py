#!/usr/bin/env python
# encoding: utf-8


SHOW_DIV = 1
SHOW_DIS = 2
SHOW_UPZ = 4
SHOW_UNI = 8
SHOW_MUN = 16
SHOW_CCP = 32
SHOW_THA = 64
SHOW_WRD = 128
SHOW_ADM = 256
SHOW_INS = 512

REQUIRED = {
    'Upazila': [
        SHOW_UPZ,
    ],
    'Thana': [SHOW_THA],
    'Municipality': [SHOW_MUN],
    'Union': [
        SHOW_UPZ | SHOW_UNI,
        SHOW_UPZ | SHOW_THA | SHOW_UNI,
    ],
    'Ward': [
        SHOW_ADM | SHOW_MUN | SHOW_WRD,
        SHOW_ADM | SHOW_CCP | SHOW_WRD,
    ],
    'City': [
        SHOW_CCP,
    ],
    'University': [
        SHOW_INS,
        SHOW_UPZ | SHOW_INS,
        SHOW_THA | SHOW_INS,
    ],
    'College': [
        SHOW_INS,
        SHOW_UPZ | SHOW_INS,
        SHOW_THA | SHOW_INS,
    ],
    'College hall committee': [
        SHOW_INS,
        SHOW_UPZ | SHOW_INS,
        SHOW_THA | SHOW_INS,
    ],
    'University hall committee': [
        SHOW_INS,
        SHOW_UPZ | SHOW_INS,
        SHOW_THA | SHOW_INS,
    ],
    'Union Ward': [
        SHOW_UPZ | SHOW_UNI | SHOW_WRD,
        SHOW_UPZ | SHOW_THA | SHOW_UNI | SHOW_WRD,
    ]
}

VISIBILITY = {
    'City':                       SHOW_UPZ | SHOW_CCP | SHOW_THA | SHOW_WRD | SHOW_UNI,
    'College':                    SHOW_UPZ | SHOW_THA | SHOW_INS,
    'College hall committee':     SHOW_UPZ | SHOW_THA | SHOW_INS,
    'DEFAULT':                    SHOW_DIV | SHOW_DIS,
    'District':                   SHOW_DIV | SHOW_DIS,
    'Municipality':               SHOW_UPZ | SHOW_MUN | SHOW_THA | SHOW_WRD | SHOW_UNI,
    'Thana':                      SHOW_UPZ | SHOW_ADM | SHOW_THA | SHOW_WRD | SHOW_UNI,
    'Union':                      SHOW_UPZ | SHOW_ADM | SHOW_THA | SHOW_WRD | SHOW_UNI,
    'University':                 SHOW_UPZ | SHOW_THA | SHOW_INS,
    'University hall committee':  SHOW_UPZ | SHOW_THA | SHOW_INS,
    'Upazila':                    SHOW_UPZ | SHOW_ADM | SHOW_THA | SHOW_WRD | SHOW_UNI,
    'Ward':                       SHOW_UPZ | SHOW_ADM | SHOW_THA | SHOW_WRD | SHOW_UNI,
    'Union Ward':                 SHOW_UPZ | SHOW_WRD | SHOW_UNI,
}

QUERY = "insert into pdb.required_conditions (id, keyword, condition)\
 values(nextval('pdb.required_condition_seq'), '%s', %s);"

V_QUERY = "insert into pdb.visibility_conditions (id, keyword, condition)\
 values(nextval('pdb.visibility_condition_seq'), '%s', %s);"


def main():
    """Entry point"""
    for k in REQUIRED:
        for cond in REQUIRED[k]:
            print(QUERY % (k, cond))
    for k in VISIBILITY:
        print(V_QUERY % (k, VISIBILITY[k]))


if __name__ == '__main__':
    main()
