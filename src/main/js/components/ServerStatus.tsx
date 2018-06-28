import * as React from 'react';

class ServerStatus extends React.Component<any, any> {

  private timerID:any;

  constructor(props: any) {
    super(props);
    this.setState({
        state: "GOOD"
    });
    this.timerID = null;
  }

  componentDidMount() {
    this.timerID = setInterval(
      () => this.tick(),
      1000
    );
  }

  componentWillUnmount() {
    clearInterval(this.timerID);
  }

  tick() {
      fetch("/pdb/status", { credentials: 'include'} )
        .then(response => response.json())
        .then(json => {
            if(json.status == 1)  {
              this.setState({ state: "GOOD" });
            } else if (json.status == 2) {
              this.setState({ state: "Update available! Please refresh this page" });
            } else {
              this.setState({ 
                  state: "You have been logged out, please re-login in another window, to retain this window"
              });
            }
        });
  }

  render() {
      return ( <div>{this.state.state}</div>);
  }
}

export default ServerStatus;
