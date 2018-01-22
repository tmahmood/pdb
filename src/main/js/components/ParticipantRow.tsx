import * as React from 'react';
import {Table, Input, Label, Button, ButtonGroup} from 'reactstrap';
import {Dropdown, DropdownItem, DropdownMenu, DropdownToggle} from 'reactstrap';
import ApprovalStatus from './ApprovalStatus';
import DivisionView from './DivisionView';
import DistrictView from './DistrictView';
import UpazilaView from './UpazilaView';
import CityCorpView from './CityCorpView';
import ApprovalToolBox from './ApprovalToolBox';

class ParticipantRow extends React.Component<any, any> {
    constructor(props: any) {
        // row, index
        super(props);
        this.state = {
            selected: false,
            color: null,
        }
        this.toggleSelection = this.toggleSelection.bind(this);
    }

    renderDate() {
        var date: any = new Date(this.props.eventDate)
        return date.toDateString();
    }
    
    toggleSelection(to:String, curState:boolean, color:String) {
        this.setState({
            selected: curState,
            color: color
        });
        this.props.updateSelectedRows(this.props.participantId, curState, to);
    }

    render() {
        var parent: any = this;
        return <tr className={this.state.selected ? this.state.color: ""}>
           <td>{this.props.eventName}</td>
           <td>{this.renderDate()}</td>
           <td>{this.props.name}</td>
           <td>{this.props.designationName}</td>
           <td>{this.props.partyName}</td>
           <td>{this.props.organizationName}</td>
           <td>{this.props.committeeName}</td>
           <td><DivisionView {...this.props} /></td>
           <td><DistrictView {...this.props} /></td>
           <td><CityCorpView {...this.props} /></td>
           <td>{this.props.municipalityName || '-'}</td> 
           <td><UpazilaView {...this.props} /></td> 
           <td>{this.props.unionWard }</td> 
           <td>{this.props.age}</td>
           <td>{this.props.gender}</td>
           <td>{this.props.phone}</td>
           <td>{this.props.email}</td>
           <td><ApprovalStatus approvalStatus={this.props.approvalStatus} /></td>
           <td>{this.props.userName}</td>
           {this.props.pending && this.props.userDetails != null && <td>
                <ApprovalToolBox {...this.props} toggleSelection={this.toggleSelection} />
           </td>}
        </tr>
    }
}

export default ParticipantRow;
