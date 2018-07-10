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
    'Union Word': [
        SHOW_UPZ | SHOW_UNI | SHOW_WRD,
        SHOW_UPZ | SHOW_THA | SHOW_UNI | SHOW_WRD,
    ]
}

QUERY = "insert into pdb.required_conditions (id, keyword, condition)\
 values(nextval('pdb.required_condition_seq'), '%s', %s);"


def main():
    """Entry point"""
    for k in REQUIRED:
        for cond in REQUIRED[k]:
            print(QUERY % (k, cond))


if __name__ == '__main__':
    main()
