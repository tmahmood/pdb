import * as React from 'react';
import {Table, Input, Label, Button, ButtonGroup} from 'reactstrap';


class ButtonReviewParticipant extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.handleRowDetailsClick = this.handleRowDetailsClick.bind(this);
    }

    handleRowDetailsClick(event:any) {
        this.props.updateCurrentSelectedRow(this.props.index, this.props.action, this.props.extra);

    }

    render() {
        if(this.props.pending) {
            return <Button color="primary" onClick={this.handleRowDetailsClick} size="sm">
                    <i className={this.props.icon}></i>
               </Button>
        } else {
            return <span> - </span>;
        }
    }
}
export default ButtonReviewParticipant;

