import * as React from 'react';
import LocationField from './LocationField';


class OrganizationSelector extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }


    render() {
        return <LocationField update={this.props.update}
                              source={this.props.source}
                              field="participantOrganization"
                              caption="Party Organization"
                              locationType="organizations"
                              idKey="name"
                              value={this.props.value}
                              canCreate={true}
                          />
    }
}
export default OrganizationSelector;

