import * as React from 'react';
import Select from 'react-select';

interface IFilterRowSelectState {
    value?: [any]
    items?: [any]
}

class FilterRowSelect extends React.Component<any, IFilterRowSelectState> {

    readonly state: IFilterRowSelectState = {};

    constructor(props: any) {
        super(props);
        this.handleSelectChange = this.handleSelectChange.bind(this);
        this.state = {
            value: props.value || {}
        }
    }

    public fetchUrlJSONResponse(url: string, onReceive:any) {
        fetch(url, { credentials: 'include' })
            .then((response: any ) => response.json())
            .then((json) => onReceive(json))
    }

    public componentWillMount() {
        const props = this.props;
        if (props.notRemote) {
            const listing = this.props.buildItems();
            this.setState({
               items: listing.map((v:any) => props.getOption(v))
            });
            return;
        }
        if(props.urls) {
            props.urls.map((url: string) => {
                this.fetchUrlJSONResponse(url, (json:any) => {
                    let items:any = this.state.items;
                    if(items === undefined) {
                        items = [];
                    }
                    items = items.concat(json._embedded[props.src].map((item: any) => {
                        return props.getOption(item);
                    }));
                    this.setState({ items })
                });
            });
        } else {
            this.fetchUrlJSONResponse(props.url, (json: any) => {
                const items = json._embedded[props.src].map((item: any) => {
                    return props.getOption(item);
                });
                this.setState({ items })
            });
        }
    }

    public handleSelectChange(value:any) {
        this.setState({ value });
        if('value' in value) {
            this.props.updateFilter(this.props.src, value.value);
        } else  {
            this.props.updateFilter(this.props.src, value);
        }
    }

    public render() {
        return <Select multi={true} onChange={this.handleSelectChange} options={this.state.items}
                placeholder={this.props.placeholder} value={this.state.value} removeSelected={true}
        />

    }
}
export default FilterRowSelect;
