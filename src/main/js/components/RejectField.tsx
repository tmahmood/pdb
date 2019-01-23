import * as React from 'react';
import {Button, ButtonGroup, Col, Popover, PopoverBody, PopoverHeader, Row, Table} from 'reactstrap';
import SimpleDate from './SimpleDate';
import ApprovalToolBox from "./ApprovalToolBox";


interface IRejectFieldState {
    approvals: any,
    rejected: any
}

class RejectField extends React.Component<any, any> {

    readonly state: IRejectFieldState = {
        approvals: {},
        rejected: {},
    };

    componentDidMount(): void {
        let url = this.props.apiLinks.participantApproval.replace("__participant_id__", this.props.participantId);
        // lets see if any
        fetch(url, {credentials: 'include'})
            .then(response => response.json())
            .then(json => {
                this.setState({
                    approvals: json._embedded.approvals
                }, () => {
                    let rejected = this.state.rejected;
                    for (let key in Object.keys(this.state.approvals)) {
                        let e = this.state.approvals[key];
                        rejected[e.fieldName] = e.note;
                    }
                });
            });
    }

    public updateRejectedRow = (field: string, note: string) => {
        let rejected: any = this.state.rejected;
        if (field in rejected) {
            delete rejected[field];
        } else {
            rejected[field] = note;
        }
        this.setState({rejected});
    };

    public getRejected = () => {
        try {
            return this.state.rejected;
        } catch (TypeError) {
            return {};
        }
    };

    render() {
        const key = 'participant_details_field_key_' + this.props.participantId + '_';
        let rejected: any = {};
        for (let key in Object.keys(this.state.approvals)) {
            let field = this.state.approvals[key];
            rejected[field['fieldName']] = true;
        }
        const dataGroups = [
            {
                rows: [
                    [
                        ['EVT', 'eventName', true],
                        ['NAM', 'name', true],
                        ['EML', 'email', true],
                        ['DSG', 'designationName', true],
                        ['PRT', 'partyName', true],
                        ['MUN', 'municipalityName', true],
                        ['UNI', 'unionName', true],
                    ],
                    [
                        ['EVD', 'eventDate', true, <SimpleDate date={this.props.eventDate} key={key + 'event_date'}/>],
                        ['PHN', 'phone', true],
                        ['ORG', 'organizationName', true],
                        ['COM', 'committeeName', true],
                        ['UPX', 'upazilaName', true],
                        ['WRD', 'ward', true],
                    ],
                    [
                        ['AGE', 'age', true],
                        ['GEN', 'gender', true],
                        ['DIV', 'divisionName', true],
                        ['CCP', 'citycorporationName', true],
                        ['DIS', 'districtName', true],
                        ['THN', 'thanaName', true],
                    ]
                ],
                size: [4, 4, 4],
            }
        ].map((group: any, index: number) => {
            return <Row key={key + index}>{group.size.map((size: number, indexInner: number) => {
                return <Col md={this.props.size}>
                    <Table size="sm" striped={true} bordered={true} className="smallTable">
                        <tbody>
                        {group.rows[indexInner] && group.rows[indexInner].map((elm: any) => {
                            return this.renderApprovalToolBox(elm[0], elm[1], elm[2], elm[3] || null);
                        })}
                        </tbody>
                    </Table>
                </Col>
            })
            }</Row>
        });
        // we have all the details about currently selected participant in props
        return (
            <Popover isOpen={this.props.show}
                     target={'ParticipantReviewBtn' + this.props.target}
                     outOfBoundaries={true}>
                <PopoverHeader>
                    REVIEW: <b>{this.props.name}</b>
                </PopoverHeader>
                <PopoverBody>
                    {dataGroups}
                    <ButtonGroup>
                        {this.ifRowSelectedAndUserNotDataEntry() &&
                        <Button size="sm" onClick={this.toggleIsOpen} color="success">Save</Button>}
                        <Button size="sm" onClick={this.toggleClose} color="danger">Close</Button>
                    </ButtonGroup>
                </PopoverBody>
            </Popover>
        );
    }

    public renderApprovalToolBox(caption: any, field: any, hasAction: any, view?: any) {
        return <ApprovalToolBox caption={caption}
                                whichField={field}
                                withAction={hasAction}
                                source={this.props}
                                updateRejectedRow={this.updateRejectedRow}
                                rejected={this.state.rejected}
                                approvals={this.state.approvals}
                                view={view || null}/>
    }

    ifRowSelectedAndUserNotDataEntry = () => {
        return this.props.userDetails.roles.indexOf('ROLE_DATA_ENTRY') < 0;
    };

    public toggleClose = () => {
        this.props.onApprovalUpdate(false);
    };

    public toggleIsOpen = () => {
        if (this.ifRowSelectedAndUserNotDataEntry()) {
            const pid: number = this.props.participantId;
            let d: any = {};
            d[pid] = {
                id: `${pid}`,
                rejected: this.state.rejected
            };
            fetch(this.props.apiLinks.updateApprovalStatus, {
                body: JSON.stringify(d),
                credentials: 'include',
                headers: {'Content-Type': 'application/json'},
                method: 'post',
            }).then(() => this.props.onApprovalUpdate(true));
        }
    };
}

export default RejectField;

