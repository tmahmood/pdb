import * as React from 'react';
import InputField from './InputField';

class CommitteeInstitute extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
        if(this.props.visible) {
            return <InputField caption="Committee Institute" fieldType="text"
                               field="participantWhichCommittee"
                               update={this.props.update} />
        } else {
            return '';
        }
    }
}
export default CommitteeInstitute;

