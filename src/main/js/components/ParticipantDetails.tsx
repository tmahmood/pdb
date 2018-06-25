import * as React from 'react';
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from 'reactstrap';

import CityCorpView from './CityCorpView';
import DistrictView from './DistrictView';
import DivisionView from './DivisionView';
import MunicipalityView from './MunicipalityView';
import SimpleDate from './SimpleDate';
import TableGroups from './TableGroups';
import UpazilaView from './UpazilaView';

class ParticipantDetails extends React.Component<any, any> {
    constructor(props: any) {
        // row, index
        super(props);
        this.toggle= this.toggle.bind(this);
        this.handleDoneClick = this.handleDoneClick.bind(this);
        this.getRejected = this.getRejected.bind(this);
    }

    public handleDoneClick() {
        this.toggle();
    }

    public getRejected() {
        try {
            return this.props.rejected[this.props.participantId].rejected;
        } catch(TypeError) {
            return {};
        }
    }

    public toggle() {
        this.props.toggleIsOpen();
    }

    public render() {
        const key = 'participant_details_field_key_' + this.props.participantId + '_';
        const dataGroups = [
            {
                rows: [
                    [
                        ['Event Name', 'eventName', true], 
                        ['Date', 'eventDate', true, <SimpleDate date={this.props.eventDate} key={key + 'event_date'} />], 
                    ]
                ],
                size: [8],
            }, {
                rows: [
                    [
                        ['Name', 'name', true], 
                        ['Age', 'age', true], 
                        ['Gender', 'gender', true], 
                        ['Phone', 'phone', true], 
                        ['Email', 'email', true], 
                    ], [
                        ['Designation', 'designationName', true], 
                        ['Party', 'partyName', true], 
                        ['Organization', 'organizationName', true], 
                        ['Committee', 'committeeName', true], 
                    ]
                ],
                size: [6, 6],
            }, {
                rows: [
                    [
                        ['Division', 'divisionId', true, <DivisionView {...this.props}  key={key + 'division_id'}/>], 
                        ['District', 'districtId', true, <DistrictView {...this.props}  key={key + 'district_id'} />], 
                        ['Upazila',  'upazilaId',  true, <UpazilaView  {...this.props}  key={key + 'upazila_id'} />], 
                    ], [
                        ['City Corporation', 'cityCorps', true, <CityCorpView {...this.props}  key={key + 'city_corps_id'} />],
                        ['Municipality',  'municipalityId',  true, <MunicipalityView  {...this.props}  key={key + 'municipality_id'} />], 
                        ['Thana',  'thana',  true], 
                        ['Union/Ward', 'unionWard', true], 
                    ]
                ],
                size: [6, 6],
            }
        ];
        return <Modal isOpen={this.props.rowSelected} size="lg">
                  <ModalHeader toggle={this.toggle}>{this.props.name}</ModalHeader>
                  <ModalBody>
                    <TableGroups dataGroups={dataGroups} source={this.props}
                                 updateRejectedRow={this.props.updateRejectedRow}
                                 getRejected={this.getRejected} />
                  </ModalBody>
                  <ModalFooter>
                    <Button color="success" onClick={this.handleDoneClick}>Done</Button>
                  </ModalFooter>
               </Modal>
    }
}

export default ParticipantDetails;
