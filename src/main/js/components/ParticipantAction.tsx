import * as React from 'react';
import ButtonReviewParticipant from './ButtonReviewParticipant';
import {ButtonGroup} from 'reactstrap';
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
        const props = this.props;
        const cellInfo = this.props.cellInfo;
        if (!props.pending && !props.trash) {
            return <span>{' - '}</span>
        }
        let color = "secondary";
        if(cellInfo.original.participantId in props.rejected) {
            color = "danger";
        }
        const def: any = !props.trash && this.drawDefaultActions(cellInfo, props, color);
        const pending: any = props.pending && this.drawPendingRelatedActions(cellInfo, props);
        const trash: any = props.trash && this.drawTrashRelatedIcons(cellInfo, props);
        return <ButtonGroup>
            {def}
            {pending}
            {trash}
        </ButtonGroup>
    }

    public updateCurrentSelectedRow(index: number, actionType: string, extra: any) {
        const props = this.props;
        if (actionType === 'review') {
        } else if (actionType === 'restore') {
            localStorage.setItem('usePreviousUrl', 'no');
            const url = props.apiLinks.restoreParticipantUrl.replace('__participant_id__', extra);
            fetch(url, {credentials: 'include'}).then(response => props.refreshTable())
        } else if (actionType === 'delete') {
            localStorage.setItem('usePreviousUrl', 'no');
            const parent = this;
            const url = props.apiLinks.participantDelete + extra;
            fetch(url, {credentials: 'include', method: 'DELETE'}).then(response => props.refreshTable())
        } else if (actionType === 'trash') {
            localStorage.setItem('usePreviousUrl', 'no');
            const url = props.apiLinks.trashParticipantUrl.replace('__participant_id__', extra);
            fetch(url, {credentials: 'include'}).then(response => props.refreshTable())
        } else if (actionType === 'approve') {
            const url = this.props.apiLinks.participantApprove.replace('__participant_id__', extra);
            fetch(url, {credentials: 'include', method: 'get'})
                .then(response => props.refreshTable())
        } else {
        }
    }

    private drawDefaultActions(cellInfo: any, props: any, color: any) {
        const isDataEntry = this.props.userDetails.roles.indexOf('ROLE_DATA_ENTRY') >= 0;
        return <React.Fragment>
            {!isDataEntry &&
            <ButtonReviewParticipant index={cellInfo.index}
                                     action={(index: any, extra: any) => {
                                         const url = props.apiLinks.participantApprove.replace('__participant_id__', extra);
                                         fetch(url, {credentials: 'include', method: 'get'})
                                             .then(response => props.refreshTable())
                                     }}
                                     color="success"
                                     extra={cellInfo.original.participantId}
                                     pending={props.pending} icon="fas fa-check"/>
            }
            <ButtonReviewParticipant index={cellInfo.index}
                                     action={(index: any, extra: any) => {
                                         this.props.showReviewWindow(index, 'review')
                                     }}
                                     id={"ParticipantReviewBtn" + cellInfo.index}
                                     pending={props.pending} icon="fas fa-search" color={color}/>

            <ButtonReviewParticipant index={cellInfo.index}
                                     action={(index: any, extra: any) => {
                                         this.props.showEditWindow(index, extra);
                                     }}
                                     color="primary" id={"ParticipantEditBtn" + cellInfo.index}
                                     pending={props.pending} icon="fas fa-edit"
                                     extra={cellInfo.original.participantId}/>
        </React.Fragment>
    }

    private drawTrashRelatedIcons(cellInfo: any, props: any) {
        return <React.Fragment>
            <ButtonReviewParticipant index={cellInfo.index}
                                     action={(index: any, extra: any) => {
                                         localStorage.setItem('usePreviousUrl', 'no');
                                         const url = props.apiLinks.restoreParticipantUrl.replace('__participant_id__', extra);
                                         fetch(url, {credentials: 'include'}).then(response => props.refreshTable())
                                     }}
                                     color="warning"
                                     extra={cellInfo.original.participantId}
                                     pending={props.pending} icon="fas fa-check"/>

            <ConfirmAction elmId={"deleteConfirm" + cellInfo.index}
                           title={<i className="fas fa-trash"/>}
                           header="Delete Participant"
                           body="Are you sure want to delete this entry? It's not reversible"
                           btnConfirm='Delete Participant'
                           index={cellInfo.index}
                           confirmAction={(index: any, extra: any) => {
                               localStorage.setItem('usePreviousUrl', 'no');
                               const url = props.apiLinks.participantDelete + extra;
                               fetch(url, {
                                   credentials: 'include',
                                   method: 'DELETE'
                               }).then(response => props.refreshTable())
                           }}
                           extra={cellInfo.original.participantId}/>
        </React.Fragment>
    }

    private drawPendingRelatedActions(cellInfo: any, props: any) {
        return <ConfirmAction elmId={"trashConfirm" + cellInfo.index}
                              title={<i className="fas fa-trash"/>}
                              header="Trash Participant" body="Are you sure want to trash this entry?"
                              btnConfirm='Trash Participant'
                              index={cellInfo.index}
                              confirmAction={(index: any, extra: any) => {
                                  localStorage.setItem('usePreviousUrl', 'no');
                                  const url = props.apiLinks.trashParticipantUrl.replace('__participant_id__', extra);
                                  fetch(url, {credentials: 'include'}).then(response => props.refreshTable())
                              }}
                              extra={cellInfo.original.participantId}/>
    }
}

export default ParticipantAction;

