import * as React from 'react';
import LocationField from './LocationField';

class DivisionField extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
       return <LocationField update={this.props.update}
                             updateListing={this.props.updateListing}
                             value={this.props.value}
                             source={this.props.source}
                             field="participantDivision"
                             caption="Division"
                             locationType='divisions'
                             idKey='divisionId'
                         />
    }
}

export default DivisionField;
