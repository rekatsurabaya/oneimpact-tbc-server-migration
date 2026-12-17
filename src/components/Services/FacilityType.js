import React, { Component } from 'react';
import { makeStyles,withStyles } from '@material-ui/core/styles';
import FormControl from '@material-ui/core/FormControl';
import TextField from "@material-ui/core/TextField";
import Autocomplete from "@material-ui/lab/Autocomplete";
import Popper from "@material-ui/core/Popper";
import {setRegionStateValue,setFacilityStateValue } from "../../redux/actions/appActions";
import { withTranslation, Trans } from "react-i18next";
import { connect } from "react-redux";
import { logError } from '../../helpers/auth';
import { getLsData, setLsData } from '../../service/lsencryption';

const useStyles = makeStyles((theme) => ({
  root: {
    display: 'flex',
  },
  formControl: {
    margin: theme.spacing(3),
  },
}));

class FacilityType extends Component {

  constructor(props) {
    super(props);
    this.state = {
      regionvalue: null,
      getHospitalname: [],
      getRegionName: [],
      hospitalId: 0,
      hospitalname: "",
      value: "",
      hospitaladdress: "",
    };
    this.handlechange = this.handlechange.bind(this);
    this.updatebottomsheet = this.updatebottomsheet.bind(this);
  }

  handlechange(value) {
    try {
      if (value) {
        var values = value;
        this.setState({ selecval: value });
        // if (
        //   this.props.question.dependentQuestionsList &&
        //   this.props.question.dependentQuestionsList.length > 0
        // ) {
        //   var dependList = this.props.question.dependentQuestionsList.filter(
        //     (o) => o.selectedOption.includes(values)
        //   );
        //   this.setState({ dependantquestionlist: dependList });
        // }
        console.log("selectedHospitaldetails::", value);
        if (value) {
          setLsData("hospitalname", value.name ? value.name : "");
          setLsData("hospitalid", value.id ? value.id : 0);
          setLsData(
            "hospitaladdress",
            value.address ? value.address : ""
          );
        }
        if (this.props.nearmeflag == false) {
          this.props.updatebottomsheet(true);
          this.props.nearmeDet(value);
        }
      }
    } catch (err) {
      console.log(err);
      var errorObj = {
        component: 'FacilityType',
        method: 'handlechange',
        error: err
      }
      logError(errorObj);
    }
  }

  updatebottomsheet() {
    console.log("opem");
    this.props.updatebottomsheet(false);
  }

  render() {
    console.log("element>>",this.props.element)
    const PopperMy = function (props) {
      return (
        <Popper {...props} style={styles.popper} placement="bottom-start" />
      );
    };
    const styles = (theme) => ({
      popper: {
        width: "fit-content",
      },
    });
    let hospitaldetails = [];
    var element = this.props.element;
    if (this.props.FacilityStateValue) {
      hospitaldetails = this.props.FacilityStateValue;
    }
    console.log("hospitalList::", hospitaldetails);
    let hospitalname = hospitaldetails.name;
    const { t } = this.props;
    return (
      <div className="textboxholder .MuiFormControl-root">
      <FormControl>
        <Autocomplete
          // labelId="demo-simple-select-label"
          // id="demo-simple-select"
          options={this.props.FacilityStateValue}
          PopperComponent={PopperMy}
          value={hospitalname}
          name={element.id}
          onChange={(event, value) => {
            this.handlechange(value);
          }}
          getOptionLabel={(option) => option.name}
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder={t("Please select an option")}
              value={hospitalname}
              name={element.id}
              onClick={() => this.updatebottomsheet()}
            ></TextField>
          )}
        />
      </FormControl>
    </div>
    )
  }
}

const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    templateID:
      getLsData("templateID") != null
        ? getLsData("templateID")
        : storeState.templateID,
    communityuid: storeState.communityId,
    langId: storeState.langId,
    componentbgcolor: storeState.componentbgcolor,
    FacilityStateValue: storeState.FacilityStateValue,
    RegionStateValue: storeState.RegionStateValue,
  };
};


// export default FacilityType;
let FacilityQues = withStyles(useStyles)(withTranslation()(FacilityType));
export default connect(mapStateToProps, {setRegionStateValue,setFacilityStateValue})(FacilityQues);
