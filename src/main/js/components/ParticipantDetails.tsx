import * as React from 'react';
import {Table, Input, Label, Button, ButtonGroup, Modal, ModalHeader, ModalBody, ModalFooter} from 'reactstrap';
import {Row, Col, Dropdown, DropdownItem, DropdownMenu, DropdownToggle} from 'reactstrap';
import ApprovalStatus from './ApprovalStatus';
import DivisionView from './DivisionView';
import DistrictView from './DistrictView';
import UpazilaView from './UpazilaView';
import CityCorpView from './CityCorpView';
import ApprovalToolBox from './ApprovalToolBox';
import TableGroups from './TableGroups';
import SimpleDate from './SimpleDate';

class ParticipantDetails extends React.Component<any, any> {
    constructor(props: any) {
        // row, index
        super(props);
        this.toggle= this.toggle.bind(this);
        this.updateRejectedFieldAndNote = this.updateRejectedFieldAndNote.bind(this);
        this.handleMarkedAsApproved = this.handleMarkedAsApproved.bind(this);
        this.getRejected = this.getRejected.bind(this);
    }

    handleMarkedAsApproved() {
        this.toggle();
    }

    updateRejectedFieldAndNote(field:string, note:string) {
        var rejected:any = {}
        try {
            rejected = this.props.rejected[this.props.participantId].rejected;
        } catch(TypeError) {
        }
        if (field in rejected) {
            delete rejected[field];
        } else {
            rejected[field] = note;
        }
        this.props.update(rejected);
    }

    getRejected() {
        try {
            return this.props.rejected[this.props.participantId].rejected;
        } catch(TypeError) {
            return {};
        }
    }

    toggle() {
        this.props.toggleIsOpen();
    }

    render() {
        var parent: any = this;
        const dataGroups = [
            {
                size: [8],
                rows: [
                    [
                        ['Event Name', this.props.eventName, true], 
                        ['Event Date', 'eventDate', true, <SimpleDate date={this.props.eventDate} />], 
                    ]
                ]
            }, {
                size: [6, 6],
                rows: [
                    [
                        ['Name', this.props.name, true], 
                        ['Age', this.props.age, true], 
                        ['Gender', this.props.gender, true], 
                        ['Phone', this.props.phone, true], 
                        ['Email', this.props.email, true], 
                    ], [
                        ['Designation', this.props.designationName, true], 
                        ['Party', this.props.partyName, true], 
                        ['Organization', this.props.organizationName, true], 
                        ['Committee', this.props.committeeName, true], 
                    ]
                ]
            }, {
                size: [6, 6],
                rows: [
                    [
                        ['Division', 'divisionId', true, <DivisionView {...this.props} />], 
                        ['District', 'districtId', true, <DistrictView {...this.props} />], 
                        ['Upazila',  'upazilaId',  true, <UpazilaView  {...this.props} />], 
                    ], [
                        ['City Corporation', 'citiCorp', true, <CityCorpView {...this.props} />],
                        ['Municipality', this.props.municipalityName, true], 
                        ['Union/Ward', this.props.unionWard, true], 
                    ]
                ]
            }
        ];
        return <Modal isOpen={this.props.rowSelected} size="lg">
                  <ModalHeader toggle={this.toggle}>{this.props.name}</ModalHeader>
                  <ModalBody>
                    <TableGroups dataGroups={dataGroups}
                                 handleUpdate={this.updateRejectedFieldAndNote}
                                 getRejected={this.getRejected} />
                  </ModalBody>
                  <ModalFooter>
                    <Button color="success" onClick={this.handleMarkedAsApproved}>
                      Mark as <b>Approved</b></Button>
                  </ModalFooter>
               </Modal>
    }
}

export default ParticipantDetails;
