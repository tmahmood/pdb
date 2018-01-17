import * as React from 'react';
import {Table, Input, Label, Button, ButtonGroup} from 'reactstrap';
import {Dropdown, DropdownItem, DropdownMenu, DropdownToggle} from 'reactstrap';

class ApprovalStatus extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
        if(this.props.approvalStatus == 1) {
            return "New Entry";
        } else if (this.props.approvalStatus == 2) {
            return "Team Approved";
        } else if (this.props.approvalStatus == 3) {
            return "Research Team Approved";
        } else if (this.props.approvalStatus == 4) {
            return "Finalized";
        } else {
            return "Unknown Status: " + this.props.approvalStatus;
        }
    }
}

export default ApprovalStatus;
