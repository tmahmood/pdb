import * as React from 'react';
import { Button } from 'reactstrap';


class ButtonReviewParticipant extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
        this.handleRowDetailsClick = this.handleRowDetailsClick.bind(this);
    }

    public handleRowDetailsClick(event: any) {
        this.props.updateCurrentSelectedRow(this.props.index, this.props.action, this.props.extra);

    }

    public render() {
        return <Button color={this.props.color || 'primary'}
            onClick={this.handleRowDetailsClick} size="sm">
            <i className={this.props.icon} />
        </Button>
    }
}
export default ButtonReviewParticipant;

