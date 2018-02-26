import * as React from 'react';
import LocationField from './LocationField';

class TeamSelection extends React.Component<any, any> {
    constructor(props: any) {
        super(props);
    }


    render() {
        return <LocationField update={this.props.update}
                              source={this.props.source}
                              field="participantRoleName"
                              caption="Team"
                              locationType="teams"
                              idKey="roleName"
                              value={this.props.value}
                              optionFormat={(item:any) => {
                                  return item.teamName + ' - ' + item.teamLeader;
                              }} 
                          />
    }
}

export default TeamSelection;

