import * as React from "react";
import FormFields from "reactjs_dynamic_form";


interface ITeamListState {
    teams?: { [id: string]: any }
}

class TeamList extends React.Component<any, ITeamListState> {

    readonly state: any = {};

    componentDidMount() {
        let url = this.props.apiLinks.teams;
        fetch(url, {credentials: 'include'})
            .then(response => response.json())
            .then(responseData => {
                this.setState({
                    teams: responseData['_embedded']['teams'],
                });
            });
    }

    getFields() {
        return {
            defaults: {
                headers: {credentials: "include"},
                whatChanged: this.state.whatChanged,
            },
            layout: [{
                fields: [{
                    caption: "Teams", field: "teamList",
                    clearable: true,
                    fieldType: "select",
                    update: this.props.onChange,
                    options: this.state.teams.map((team: any) => {
                        return {label: team.teamName, value: team.roleName}
                    }),
                }],
                size: [12],
            }]
        };
    }

    render() {
        if (this.state.teams) {
            return <FormFields fields={this.getFields()} key="whichTeamToSelect"/>
        }
        return <b>Select duration</b>
    }
}


export default TeamList;
