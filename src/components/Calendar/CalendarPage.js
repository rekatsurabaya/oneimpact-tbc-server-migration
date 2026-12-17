import React, { Component } from "react";
import Grid from "@material-ui/core/Grid";
import Calendartabs from "./Calendartabs.js";
class CalendarPage extends Component {
  constructor(props) {
    super(props);

    this.state = {
      isLoading: false,
    };
  }

  render() {
    return (
      <div className="gk-page getknowledgeable_page">
        <div className="gridcontainer">
          <Grid container spacing={3} className="gridcontainer">
            <Grid item xs={12} className="caldivcontent zero">
              <Calendartabs></Calendartabs>
            </Grid>
          </Grid>
        </div>
      </div>
    );
  }
}

export default CalendarPage;
