import * as React from 'react';
import ButtonReviewParticipant from './ButtonReviewParticipant';
import { Button, ButtonGroup, Col, Row } from 'reactstrap';
import ConfirmAction from './ConfirmAction';


interface IActionState {
    cellInfo: {[id:string]: any}
}

class ParticipantAction extends React.Component<any, IActionState> {
    state: IActionState
    constructor(props: any) {
        super(props);
        this.state = {
            cellInfo: props.cellInfo
        }
        this.updateCurrentSelectedRow = this.updateCurrentSelectedRow.bind(this);
    }

    public render() {
        const parent = this;
        const props = this.props;
        const cellInfo = this.props.cellInfo;
        if (!props.pending) {
            return <span>{' - '}</span>
        }
        let color = "secondary";
        if(cellInfo.original.participantId in props.rejected) {
            color = "danger";
        }
        return <ButtonGroup>
        {! (this.props.userDetails.roles.indexOf('ROLE_DATA_ENTRY') >= 0) &&
            <ButtonReviewParticipant index={cellInfo.index} action="approve" color="success"
                updateCurrentSelectedRow={this.updateCurrentSelectedRow}
                extra={cellInfo.original.participantId}
                pending={props.pending} icon="fas fa-check" />}
            <ButtonReviewParticipant index={cellInfo.index} action="review" id={"ParticipantReviewBtn" + cellInfo.index}
                updateCurrentSelectedRow={this.updateCurrentSelectedRow}
                pending={props.pending} icon="fas fa-search" color={color} />
            <ButtonReviewParticipant index={cellInfo.index} action="edit" color="primary"
                updateCurrentSelectedRow={this.updateCurrentSelectedRow}
                pending={props.pending} icon="fas fa-edit"
                extra={cellInfo.original.participantId} />
            <ConfirmAction elmId={"deleteConfirm" + cellInfo.index}
                title={<i className="fas fa-trash" />}
                header="Delete Participant" body="Are you sure want to delete this entry?"
                btnConfirm='Delete Participant'
                index={cellInfo.index} action="delete"
                confirmAction={this.updateCurrentSelectedRow}
                extra={cellInfo.original.participantId} />
        </ButtonGroup>
    }

    public updateCurrentSelectedRow(index: number, actionType: string, extra: any) {
        const props = this.props;
        if (actionType === 'review') {
            this.props.showReviewWindow(index, actionType); 
        } else if (actionType === 'delete') {
            localStorage.setItem('usePreviousUrl', 'no');
            const parent = this;
            const url = props.apiLinks.participantDelete + extra;
            fetch(url, { credentials: 'include', method: 'DELETE' }).then(response => props.refreshTable())
        } else if (actionType === 'approve') {
            const parent = this;
            const url = this.props.apiLinks.participantApprove.replace('__participant_id__', extra);
            fetch(url, { credentials: 'include', method: 'get' })
                .then(response => props.refreshTable())
        } else {
            this.props.history.push(this.props.apiLinks.participantEdit + extra);
        }
    }
}

export default ParticipantAction;

