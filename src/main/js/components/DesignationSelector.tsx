import * as React from 'react';
import LocationField from './LocationField';


class DesignationSelector extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }

    render() {
        return <LocationField field="participantDesignation"
                              caption="Party Designation"
                              locationType="designations"
                              canCreate={true}
                              idKey="name"
                              {...this.props}
                          />
    }

}
export default DesignationSelector;

