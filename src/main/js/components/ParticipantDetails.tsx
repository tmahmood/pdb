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
        this.handleMarkedAsApproved = this.handleMarkedAsApproved.bind(this);
        this.getRejected = this.getRejected.bind(this);
    }

    handleMarkedAsApproved() {
        this.props.markAsApproved(this.props.participantId);
        this.toggle();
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
        const props = this.props;
        const dataGroups = [
            {
                size: [8],
                rows: [
                    [
                        ['Event Name', 'eventName', true], 
                        ['Date', 'eventDate', true, <SimpleDate date={this.props.eventDate} />], 
                    ]
                ]
            }, {
                size: [6, 6],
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
                ]
            }, {
                size: [6, 6],
                rows: [
                    [
                        ['Division', 'divisionId', true, <DivisionView {...this.props} />], 
                        ['District', 'districtId', true, <DistrictView {...this.props} />], 
                        ['Upazila',  'upazilaId',  true, <UpazilaView  {...this.props} />], 
                        ['Thana',  'thana',  true], 
                    ], [
                        ['City Corporation', 'citiCorp', true, <CityCorpView {...this.props} />],
                        ['Municipality', 'municipalityName', true], 
                        ['Union/Ward', 'unionWard', true], 
                    ]
                ]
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
                    <Button color="success" onClick={this.handleMarkedAsApproved} 
                            disabled={props.userDetails.roles.indexOf(props.roleName) < 0}>
                      Mark as <b>Approved</b></Button>
                  </ModalFooter>
               </Modal>
    }
}

export default ParticipantDetails;
