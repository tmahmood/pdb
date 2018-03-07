import * as React from 'react';
import {Table, Input, Label, Button, ButtonGroup} from 'reactstrap';
import {Link} from "react-router-dom";


class ButtonEditParticipant extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
        if(this.props.pending) {
            return <Link to={"/pdb/edit/" + this.props.participantId}>
                            <i className="fas fa-edit"></i>
                        </Link>
        } else {
            return <span> - </span>;
        }
    }
}
export default ButtonEditParticipant;

