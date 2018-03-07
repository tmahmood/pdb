import * as React from 'react';
import {Table, Input, Label, Button, ButtonGroup} from 'reactstrap';


class ButtonReviewParticipant extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.handleRowDetailsClick = this.handleRowDetailsClick.bind(this);
    }

    handleRowDetailsClick(event:any) {
        this.props.updateCurrentSelectedRow(this.props.index, "review");

    }

    render() {
        if(this.props.pending) {
            return <Button color="primary" onClick={this.handleRowDetailsClick} size="sm">
                    <i className="fas fa-info"></i>
               </Button>
        } else {
            return <span> - </span>;
        }
    }
}
export default ButtonReviewParticipant;

