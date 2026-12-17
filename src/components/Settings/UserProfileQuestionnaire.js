import React, { Component } from "react";
import swal from "sweetalert";
import { withTranslation } from "react-i18next";
import FormGroup from "@material-ui/core/FormGroup";
import { Popper } from "@material-ui/core";
import Input from "@material-ui/core/Input";
import FormControlLabel from "@material-ui/core/FormControlLabel";
import FormControl from "@material-ui/core/FormControl";
import TextField from "@material-ui/core/TextField";
import Radio from "@material-ui/core/Radio";
import RadioGroup from "@material-ui/core/RadioGroup";
import MenuItem from '@material-ui/core/MenuItem';
import Select from '@material-ui/core/Select';
import { connect } from "react-redux";
import { withRouter} from "react-router-dom";
import { withTheme } from "@material-ui/core/styles";
import ApiServices from "../../api/api";
import CheckboxQues from "./checkbox";
import Autocomplete from "@material-ui/lab/Autocomplete"
import { scriptCheck } from "../../api/helper";
import { logError } from "../../helpers/auth.js";
import { setLsData } from "../../service/lsencryption.js";
import { getLsData } from "../../service/lsencryption.js";
import {Grid, NativeSelect} from "@material-ui/core";
class UserProfileQuestionnaire extends Component {
  constructor(props) {

    super(props);
    this.state = {
      isLoading: true,
      userDetails: [],
      values: this.props.selectValue || null,
      phone: "",
    };
    this.handleChangeMultiple = this.handleChangeMultiple.bind(this)
    this.inputChangevent = this.inputChangevent.bind(this)
    this.inputRadioChangevent = this.inputRadioChangevent.bind(this)
    this.updatebottomsheet = this.updatebottomsheet.bind(this);
    this.handlechange = this.handlechange.bind(this);
    this.handleRegionchange = this.handleRegionchange.bind(this);
    this.getNearmeType = this.getNearmeType.bind(this);
    this.getFacilityType = this.getFacilityType.bind(this);
    this.getFacilityList = this.getFacilityList.bind(this);
    this.getRegionList = this.getRegionList.bind(this);
  }

  // componentDidMount(){
    // if(this.props.selectValue){
    //   if(this.props.selectValue.element.commonIdentifier === "PHONENUMBER"){
    //     let tempVar = this.props.selectValue;
    //     this.setState({values: tempVar.slice(3)})
    //   }
    // }
  // }

  getQuestionType(element) {
    switch (element.type.toLowerCase()) {
      case "text":
        return this.getTextType(element);
      case "number":
        return this.getPhoneNum(element);
      case "date":
        return this.getDateType(element);
      case "radio":
        return this.getRadioType(element);
      case "checkbox":
        return this.getCheckboxType(element);
      case "freetext":
        return this.getTextType(element);
      case "dropdown":
        return this.getSelectType(element);
      case "nearme":
          return this.getNearmeType(element);
      case "facility":
          return this.getFacilityType(element);
      default:
        return this.getTextType(element);
    }
  }

  inputChangevent(evt,id) {
    scriptCheck(evt);
    console.log("evt",evt.target.value,evt.target.type,id)
    var val = evt.target.type == "number" ? Math.max(0, parseInt(evt.target.value)).toString().slice(0, evt.target.maxLength) : evt.target.value;
    console.log("phone num value", val);
    if(evt.target.type=="checkbox"){
      if(this.state.values==null)
      {
        this.setState({
          values:[val]
        })
      }else{
        this.state.values.push(val)
      }
      
    }
    else{
      this.setState({ values: val })
    }
    
    // if(evt.target.type=="radio"){
      console.log("entered",this.props)
      this.props.onChangescheck(id, evt.target.value, evt.target.type);
    // }
  }

      //getnearmetype handlechange
      handlechange(id, event, value) {
        try {
          this.setState({ values: value });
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
          if (id && value && event.target) {
            this.props.onChangescheck(id, value.name, event.target.type);
          }
        } catch (err) {
          var errorObj = {
            component: 'UserProfileQuestionnaire',
            method: 'handlechange',
            error: err
          }
          logError(errorObj);
          console.log(err);
        }
      }
    
      //getfacilitytype handlechange
      handleRegionchange(id, event, value) {
        console.log("selectedregion::", value);
        try {
          this.setState({ values: value });
          // this.getFacilityList(value);
          if (this.props.nearmeflag == false) {
            this.props.updatebottomsheet(true);
            this.props.nearmeFacilityDet(value);
          }
          if (id && value && event.target) {
            this.props.onChangescheck(id, value, event.target.type);
          }
        } catch (err) {
          var errorObj = {
            component: 'UserProfileQuestionnaire',
            method: 'handleRegionchange',
            error: err
          }
          logError(errorObj);
          console.log(err);
        }
      }

     //api call to fetch regionlist
     getRegionList() {
      let { communityuid } = { ...this.props };
      var param = {
        communityId: communityuid,
      };
      console.log("regionlistparams>>", param);
      if (navigator.onLine) {
        ApiServices.getRegionListForNearmeByCommunityId(param).then((res) => {
          try {
            console.log("getRegionListForNearmeByCommunityId", res);
            if (res.data && res.data != "null" && res.data.status == 200) {
              this.setState({
                getRegionName: res.data.data,
              });
            }
          } catch (err) {
            console.log("err::", err);
            var errorObj = {
              component: 'UserProfileQuestionnaire',
              method: 'getRegionList',
              error: err
            }
            logError(errorObj);
          }
        });
      }
    }
  
    //api call to fetch hospitallist
    getFacilityList() {
      let { communityuid } = { ...this.props };
      let self = this;
      let arr = [];
      // if (navigator.geolocation) {
      //   navigator.geolocation.getCurrentPosition(function (position) {
          // console.log("position:", position);
          // arr = [position.coords.latitude, position.coords.longitude];
          // console.log("arr::", arr);
          var param = {
            communityId: communityuid,
            region: self.state.regionvalue,
          };
          console.log("nearmesearchparams::", param);
          if (navigator.onLine) {
            ApiServices.getNearmeByCommunityId(param).then((res) => {
              try {
                console.log("getNearmeByCommunityId", res);
                if (res.data && res.data != "null" && res.data.status == 200) {
                  self.setState({
                    getHospitalname: res.data.data,
                  });
                  console.log("state>>>", self.state);
                }
              } catch (err) {
                console.log("err::", err);
                var errorObj = {
                  component: 'UserProfileQuestionnaire',
                  method: 'getFacilityList',
                  error: err
                }
                logError(errorObj);
              }
            });
          }
      //   });
      // }
    }

  inputRadioChangevent(evt, id) {
    console.log("evt",evt,id)
    this.setState({ values: evt.target.value })
    this.props.onChangescheck(id, evt.target.value, evt.target.type);
  }


  // inputRadioChangevent(evt) {
  //   this.setState({ values: evt.target.value })
  // }

  phoneChange = (event) => {
    this.setState({phone : event.target.value})
    setLsData('countrycode', event.target.value)
    console.log("country code set", getLsData('countrycode'));
  }

  getPhoneNum(element) {
    console.log("this.state.values",this.state.values);
    let phoneValue = this.state.values
    if(phoneValue.includes('+91')){
      this.setState({ values : phoneValue.replace('+91', '')})
    }
    else if(phoneValue.includes('+62')){
      this.setState({ values : phoneValue.replace('+62', '')})
    }
    // this.setState({values : this.props.selectValue})
    let countryCode = getLsData('countrycode');
    console.log("userprofile countrycode", countryCode );
    return (

      <Grid container spacing={2} className="country-code">
        <Grid item xs={4}>
          <NativeSelect
            value={countryCode}
            onChange={(e) => this.phoneChange(e)}
          >
            <option>{countryCode}</option>
            <option>{countryCode ? (countryCode.includes("India") ? "Indonesia +62" : "India +91") : "Indonesia +62" }</option>
          </NativeSelect>
        </Grid>
        <Grid item xs={8}>
          <TextField
            value={this.state.values}
            name={element.questionId}
            placeholder="Please enter number"
            onChange={this.inputChangevent}
            // inputProps={{maxLength: 10}}
          ></TextField>
        </Grid>
      </Grid>
    );
  }

  getTextType(element) {
    let name = element?.question?.toLowerCase()
    let maxLength = name == 'age' ? 3 : (name == 'phone number(optional)' ? 10 : 1000);
    let type = name == 'age' ? 'number' : (name == 'phone number(optional)' ? 'number' : 'text')
    return (
      <TextField
        type={type}
        className="textfieldwrap"
        multiline
        // rows={2}
        maxRows={Infinity}
        inputProps={{ maxLength: maxLength }}
        value={this.state.values}
        name={element.questionId}
        onInput={(e) => {
          e.target.value = type == "number" ? Math.max(0, parseInt(e.target.value)).toString().slice(0, maxLength) : e.target.value
        }}
        onChange={this.inputChangevent}
      />
    );
  }

  updatebottomsheet() {
    if(navigator.onLine){
      console.log("opem");
      this.props.updatebottomsheet(false);
    }else{
      swal({
        title: "Cannot Submit in offline mode",
        icon: "error",
        button: "ok",
      }).then(() => {});
    }
  }

  //to display regions list
  getFacilityType(element) {
    try {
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
      let regioname = [];
      if (this.props.regionarr) {
        regioname = this.props.regionarr;
      }
      console.log("regionnamee::", regioname);
      const { t } = this.props;
      return (
        <div className="textboxholder .MuiFormControl-root">
          <FormControl>
            <Autocomplete
              labelId="demo-simple-select-label"
              id="demo-simple-select"
              PopperComponent={PopperMy}
              options={this.props.regionarr}
              name={element.questionId}
              value={this.state.values}
              onChange={(event, value) => {
                this.handleRegionchange(element.questionId, event, value);
              }}
              getOptionLabel={(option) => option}
              renderInput={(params) => (
                <TextField
                  {...params}
                  placeholder={t("Please select an option")}
                  name={element.questionId}
                  value={this.state.values}
                  onClick={() => this.updatebottomsheet()}
                ></TextField>
              )}
            />
          </FormControl>
        </div>
      );
    } catch (err) {
      console.log(err);
      var errorObj = {
        component: 'UserProfileQuestionnaire',
        method: 'getFacilityType',
        error: err
      }
      logError(errorObj);
    }
  }

  getNearmeType(element){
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
    if (this.props.hospitalarr) {
      hospitaldetails = this.props.hospitalarr;
    }
    console.log("hospitalList::", hospitaldetails);
    let hospitalname = hospitaldetails.name;
    const { t } = this.props;
    return (
      <div className="textboxholder .MuiFormControl-root">
      <FormControl>
        <Autocomplete
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          PopperComponent={PopperMy}
          options={this.props.hospitalarr}
          value={this.state.values}
          name={element.questionId}
          onChange={(event, value) => {
            this.handlechange(element.questionId, event, value);
          }}
          getOptionLabel={(option) => 
            option.name ? option.name : this.state.values
          }
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder={t("Please select an option")}
              value={this.state.values}
              name={element.questionId}
              onClick={() => this.updatebottomsheet()}
            ></TextField>
          )}
        />
      </FormControl>
    </div>
    )
  }

  getDropDownType(element) {
    let options = Object.keys(element.optionMap);

    return (
      <Select
        labelId="demo-simple-select-label"
        id="demo-simple-select"
        value={this.state.selecval}
        onChange={this.handleselectChange}
        name={element.id}
      >
        {
          options.map((o, i) => {
            return <MenuItem value={o}>{element.optionMap[o]}</MenuItem>
          })
        }
      </Select>
    )
  }


  getNumberType(element) {
    let name = element.question.toLowerCase()
    let maxLength = name == 'age' ? 3 : (name == 'phone number(optional)' ? 10 : 1000);
    return (
      <TextField
        type='number'
        inputProps={{ maxLength: maxLength }}
        value={this.state.values}
        name={element.questionId}
        onInput={(e) => {
          e.target.value = Math.max(0, parseInt(e.target.value)).toString().slice(0, maxLength)
        }}
        onChange={this.inputChangevent}
      />
    );
  }


  getDateType(element) {
    console.log("getDateType", element)
    return (
      <FormControlLabel
        className="getinvolvedtextboxholder"
        name={element.questionId}
        value={this.state.values}
        onChange={(evt) => this.inputChangevent(evt, element.questionId)}
        control={
          <TextField type="date" name={element.questionId} />
        }
      />
    );
  }

  getRadioType(element) {
    var radiobuttons = [];
    Object.entries(element.optionMap).forEach(entry => {
      const [key, value] = entry;
      radiobuttons.push(
        <FormControlLabel
          key={key}
          id={key}
          value={key}
          control={<Radio name={element.questionId} />}
          label={value}
          onClick={(evt) => this.inputChangevent(evt, element.questionId)}
        />
      );
    })
    return <RadioGroup value={this.state.values} name={element.name}>{radiobuttons}</RadioGroup>;
  }

  getCheckboxType(element) {
    var radiobuttons = [];
    var response = this.state.values;
    Object.entries(element.optionMap).forEach(entry => {
      const [key, value] = entry;
      let checked = response && response.includes(key) ? true : false;
      radiobuttons.push(
        <CheckboxQues
          key={key}
          value={key}
          checkedFalg={checked}
          name={element.questionId}
          label={value}
          element={element}
          inputChangevent={this.inputChangevent}
        >
        </CheckboxQues>
      );
    })
    return <FormGroup>{radiobuttons}</FormGroup>;
  }

  // getRadioType(element) {
  //   var radiobuttons = [];
  //   Object.entries(element.optionMap).forEach(entry => {
  //     const [key, value] = entry;
  //     radiobuttons.push(
  //       <FormControlLabel
  //         key={key}
  //         id={key}
  //         value={key}
  //         control={<Radio name={element.questionId} />}
  //         label={value}
  //         onClick={(evt) => this.inputRadioChangevent(evt)}
  //       />
  //     );
  //   })
  //   return <RadioGroup value={this.state.values} name={element.name}>{radiobuttons}</RadioGroup>;
  // }

  // getCheckboxType(element) {
  //   console.log(this.state.values)
  //   var radiobuttons = [];
  //   var response = this.state.values;
  //   Object.entries(element.optionMap).forEach(entry => {
  //     const [key, value] = entry;
  //     let checked = response && response.includes(key) ? true : false;
  //     radiobuttons.push(
  //       <CheckboxQues
  //         key={key}
  //         value={key}
  //         checkedFalg={checked}
  //         name={element.questionId}
  //         label={value}
  //         element={element}
  //       >
  //       </CheckboxQues>
  //     );
  //   })
  //   return <FormGroup>{radiobuttons}</FormGroup>;
  // }


  getSelectType(element) {
    var radiobuttons = [];
    let options = Object.keys(element.optionMap);
    return <Select
      id="demo-mutiple-name"
      name={element.questionId}
      value={this.state.values}
      input={<Input />}
      onChange={(ev)=>this.handleChangeMultiple(ev, element.questionId)}
    >
      {
        options.map((o) => (
          <MenuItem className="Regdropdown" key={o} value={o}>
            {element.optionMap[o]}
          </MenuItem>
        ))
      }
    </Select>
  }

  handleChangeMultiple(event, id) {
    this.setState({ values: event.target.value })
    this.props.onChangescheck(id, event.target.value, event.target.type);
  };

  getMultipleeSelectType(element) {
    var radiobuttons = [];
    let options = Object.keys(element.optionMap);
    return <Select
      id="demo-mutiple-name"
      name={element.questionId}
      multiple
      value={this.state.values}
      onChange={(ev)=>this.handleChangeMultiple(ev, element.questionId)}
      input={<Input />}
    >
      {
        options.map((o) => (
          <MenuItem key={o} value={o}>
            {element.optionMap[o]}
          </MenuItem>
        ))
      }
    </Select>
  }

  render() {
    return (
      <div>{this.getQuestionType(this.props.element)} </div>
    );
  }
}


const mapStateToProps = (state) => {
  let { storeState } = state;
  return {
    communityuid: storeState.communityId,
    langId: storeState.langId,
    selectedComponentObj: storeState.componentObj,
  };
};

const themeUserProfile = withTheme(UserProfileQuestionnaire);
const routeUserProfile = (withTranslation()(withRouter(themeUserProfile)));
export default connect(mapStateToProps, {})(routeUserProfile);