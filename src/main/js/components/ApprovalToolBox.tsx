import * as React from 'react';
import {Table, Input, Label, Button, ButtonGroup} from 'reactstrap';

class ApprovalToolBox extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.toggleSelectedStateGreen = this.toggleSelectedStateGreen.bind(this);
        this.toggleSelectedStateRed = this.toggleSelectedStateRed.bind(this);
        this.toggleSelectedStateNone = this.toggleSelectedStateNone.bind(this);
        this.handleEditButtonClick = this.handleEditButtonClick.bind(this);
        this.state = {
            CAN_APPROVE: this.props.userDetails.roles.indexOf('ROLE_APPROVAL_STAGE_1') >= 0 
                          || this.props.userDetails.roles.indexOf('ROLE_APPROVAL_STAGE_2') >= 0
                          || this.props.userDetails.roles.indexOf('ROLE_APPROVAL_STAGE_3') >= 0,
            CAN_EDIT: this.props.userDetails.roles.indexOf('ROLE_DATA_ENTRY') >= 0
        }
    }

    toggleSelectedStateGreen(event:any) {
        this.props.toggleSelection('approve', true, 'table-success')
    }

    toggleSelectedStateRed(event:any) {
        this.props.toggleSelection('reject', true, 'table-danger')
    }

    toggleSelectedStateNone(event:any) {
        this.props.toggleSelection('reject', false, null)
    }
       
    renderApprovalButtons() {
        return <ButtonGroup size="sm"> 
                <Button color="success" title="Approve" disabled={this.props.approvalStatus >= 3}
                        onClick={this.toggleSelectedStateGreen}>
                    <i className="fas fa-check-circle"></i>
                </Button>{' '}
                <Button color="danger" title="Reject" 
                        onClick={this.toggleSelectedStateRed}>
                    <i className="fas fa-times-circle"></i>
                </Button>
                <Button color="warning" title="Undecided" 
                        onClick={this.toggleSelectedStateNone}>
                    <i className="fas fa-times-circle"></i>
                </Button>
           </ButtonGroup>
    }

    handleEditButtonClick() {
    }

    renderEditButtons() {
        return <ButtonGroup size="sm"> 
                <Button color="success" title="Edit" 
                        onClick={this.handleEditButtonClick}>
                    <i className="fas fa-edit"></i>
                </Button>{' '}
           </ButtonGroup>
    }

    render(){
        return (this.state.CAN_APPROVE && this.renderApprovalButtons())
        || (this.state.CAN_EDIT && this.renderEditButtons());
    }
}
export default ApprovalToolBox;

