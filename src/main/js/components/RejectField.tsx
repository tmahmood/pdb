import * as React from 'react';
import {Table, FormGroup, Input, Label, Popover, PopoverBody, PopoverHeader, ButtonGroup} from 'reactstrap';

import CityCorpView from './CityCorpView';
import DistrictView from './DistrictView';
import DivisionView from './DivisionView';
import MunicipalityView from './MunicipalityView';
import SimpleDate from './SimpleDate';
import TableGroups from './TableGroups';
import UpazilaView from './UpazilaView';
import UnionView from './UnionView';


class RejectField extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.state = {
        }
        this.getRejected = this.getRejected.bind(this);
    }


    public getRejected() {
        try {
            return this.props.rejected[this.props.participantId].rejected;
        } catch(TypeError) {
            return {};
        }
    }

    render() {
        const key = 'participant_details_field_key_' + this.props.participantId + '_';
        const dataGroups = [
            {
                rows: [
                    [
                        ['EVT', 'eventName', true], 
                        ['NAM', 'name', true], 
                        ['EML', 'email', true], 
                        ['DSG', 'designationName', true], 
                        ['PRT', 'partyName', true], 
                        ['MUN', 'municipalityId',  true, <MunicipalityView  {...this.props}  key={key + 'municipality_id'} />], 
                        ['UNI', 'unionId',  true, <UnionView  {...this.props}  key={key + 'union_id'} />], 
                    ], 
                    [
                        ['EVD', 'eventDate', true, <SimpleDate date={this.props.eventDate} key={key + 'event_date'} />], 
                        ['PHN', 'phone', true], 
                        ['ORG', 'organizationName', true], 
                        ['COM', 'committeeName', true], 
                        ['UPX', 'upazilaId',  true, <UpazilaView  {...this.props}  key={key + 'upazila_id'} />], 
                        ['WRD', 'ward', true], 
                    ],
                    [
                        ['AGE', 'age', true], 
                        ['GEN', 'gender', true], 
                        ['DIV', 'divisionId', true, <DivisionView {...this.props}  key={key + 'division_id'}/>], 
                        ['CCP', 'cityCorps', true, <CityCorpView {...this.props}  key={key + 'city_corps_id'} />],
                        ['DIS', 'districtId', true, <DistrictView {...this.props}  key={key + 'district_id'} />], 
                        ['THN',  'thana',  true], 
                    ]
                ],
                size: [4, 4, 4],
            }
        ];
        return (
                <Popover isOpen={this.props.show} target={'ParticipantReviewBtn' + this.props.target} toggle={this.props.toggle} outOfBoundaries={true}>
                <PopoverHeader>
                    REVIEW: <b>{this.props.name}</b>
                </PopoverHeader>
                <PopoverBody>
                    <TableGroups dataGroups={dataGroups} source={this.props} fixedSize={true}
                                 updateRejectedRow={this.props.updateRejectedRow}
                                 getRejected={this.getRejected} />
                </PopoverBody>
                </Popover>
            );
    }
}
export default RejectField;

