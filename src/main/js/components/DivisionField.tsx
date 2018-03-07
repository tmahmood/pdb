import * as React from 'react';
import LocationField from './LocationField';

class DivisionField extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
       return <LocationField {...this.props}
                             field="participantDivision"
                             caption="Division"
                             locationType='divisions'
                             idKey='divisionId'
                         />
    }
}

export default DivisionField;
