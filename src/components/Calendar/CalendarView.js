import React, { useState } from 'react';
import { withRouter, useHistory } from "react-router-dom";
import Calendar from 'react-calendar';
import TimePicker from 'react-time-picker';
import DatePicker from 'react-date-picker';
import Slider from "react-slick";
import SettingsIcon from '@material-ui/icons/Settings';
import ClearSharpIcon from '@material-ui/icons/ClearSharp';
import MenuItem from '@material-ui/core/MenuItem';
import FormControl from '@material-ui/core/FormControl';
import Select from '@material-ui/core/Select';
import Services from "../../api/api";
import { getLsData, setLsData } from '../../service/lsencryption.js';
import { logError } from '../../helpers/auth.js';

function CalendarView() {

  const history = useHistory();
  if(!getLsData("valueT")) {
    setLsData( "valueT","12:00");
  }
  if(!getLsData("firstBleeding")) {
    setLsData( "firstBleeding",new Date());
  }
  if(!getLsData("pillDates")) {
    setLsData( "pillDates","");
  }
  if(!getLsData("eatenPillDates")) {
    setLsData( "eatenPillDates","");
  }
  if(!getLsData("missedPillDates")) {
    setLsData( "missedPillDates","");
  }
  const [value, setValue] = useState(new Date());
  const [firstBleeding, setFirstBleeding] = useState(new Date(getLsData("firstBleeding")));
  const [CalView, setCalView] = useState("month");
  const [DoubleCalView, setDoubleCalView] = useState(false);
  const [Today, setToday] = useState((new Date()).toDateString());
  const [pillDates, setPillDates] = useState(getLsData("pillDates").split(","));
  const [eatenPillDates, setEatenPillDates] = useState(getLsData("eatenPillDates").split(","));
  const [missedPillDates, setMissedPillDates] = useState(getLsData("missedPillDates").split(","));
  const [valueT, setValueT] = useState(getLsData("valueT"));
  const [View, setView] = useState('calendar');


  var tempDates = [];
  var tempToday = new Date();
  var tempToday1 = new Date();
  var tempToday2 = new Date();
  var tempToday3 = new Date();
  var tempToday4 = new Date();
  var tempToday5 = new Date();
  var tempToday6 = new Date();
  tempToday1.setDate(tempToday1.getDate()+1);
  tempToday2.setDate(tempToday2.getDate()+2);
  tempToday3.setDate(tempToday3.getDate()+3);
  tempToday4.setDate(tempToday4.getDate()+4);
  tempToday4.setDate(tempToday4.getDate()+5);
  tempToday4.setDate(tempToday4.getDate()+6);
  var tempEatDates = eatenPillDates;
  var tempMissPillDates = missedPillDates;
  var tempTime = valueT;
  var settings = {
    dots: false,
    infinite: true,
    speed: 500,
    slidesToShow: 1,
    swipeToSlide: true,
    adaptiveHeight: true,
    slidesToScroll: 1,
    fade: true,
    arrows:true
  };

  function onClickView() {
    if(View=="calendar"){
      setView("settings")
    } else if(View == "settings"){
      setView("calendar")
    }
  }
  function getWhatsappReminder() {
    // if (navigator.onLine) {
      var param = {
        pillDates: pillDates,
        userNo: "+917530007709"
      };
      console.log("keshika",param);
      Services.getWhatsappReminder(param).then((res) => {
        try{
          console.log(res)
          if (res.status == 200) {
            console.log("success whatsapp");
            // OffileDb.setData('applogos', res.data.data)
          }
        }catch(err){
          console.log("err::", err)
          var errorObj = {
            component: 'CalendarView',
            method: 'getWhatsappReminder',
            error: err
          }
          logError(errorObj);
        }
      })
    // }
  }
  function onChangeTime(nextTime) {
    setValueT(nextTime);
    tempTime = nextTime;
    // console.log("nextTime",nextTime)
    calculateDays(firstBleeding)
  }
  function onClickEatPill(val) {
    if(!tempEatDates.includes(val.toDateString()))
      tempEatDates.push(val.toDateString());
    for( var i = 0; i < tempMissPillDates.length; i++){ 
        if ( val.toDateString() === tempMissPillDates[i]) { 
          tempMissPillDates.splice(i, 1); 
        }
    }
    setEatenPillDates(tempEatDates)
    console.log("eatPills",tempEatDates)
  }
  function onClickMissPill(val) {
    if(!tempMissPillDates.includes(val.toDateString()))
      tempMissPillDates.push(val.toDateString());
    for( var i = 0; i < tempEatDates.length; i++){ 
        if ( val.toDateString() === tempEatDates[i]) { 
          tempEatDates.splice(i, 1); 
        }
    }
    setMissedPillDates(tempMissPillDates)
    console.log("missPills",tempMissPillDates)
  }
  function onChange(nextValue) {
    setValue(nextValue);
    // setFirstBleeding(nextValue);
    // console.log("nextValue",nextValue)
  }
  function calculateDays(val) {
    var localTempMiss = [];
    var firstMonth = val.getMonth();
    var endDate3 = new Date(val);
    var endDate6 = new Date(val);
    endDate3 = new Date(endDate3.setMonth(firstMonth+3));
    endDate6 = new Date(endDate6.setMonth(firstMonth+6));
    for(var t=new Date(val); t<=endDate6; t.setDate(t.getDate()+1)) 
    {
      if(t >= val && t <= endDate3 && (t.getDay() === val.getDay() || t.getDay() === (val.getDay()+3)%7)) {
        tempDates.push(t.toDateString())
      }
      if(t > endDate3 && t <= endDate6 && t.getDay() === val.getDay()) {
        tempDates.push(t.toDateString())
      }
    }
    for(var dateStr of tempDates){
      if(new Date(dateStr) <= new Date(Today)){
        localTempMiss.push(dateStr);
      }
    }
    console.log("Keshika",localTempMiss)
    setMissedPillDates(localTempMiss);
    setPillDates(tempDates);
    triggerReminder(Today);
  }
  function triggerReminder(dateStr) {
    if(tempDates.includes(dateStr)){
      console.log("tempTime", tempTime);
      // console.log("valueT",valueT);
      // alert("tempTime "+tempTime+" valueT "+valueT)
      var t = tempTime.split(":");
      var hour = parseInt(t[0]);
      var min = parseInt(t[1]);
      if(window.cordova){
        window.cordova.plugins.notification.local.hasPermission(function (granted) { 
          if(granted==true) {
            window.cordova.plugins.notification.local.schedule({
              title: "Ormalin",
              text: "Don't forget to eat your pills today!",
              // actions: [
              //   { id: 'yes', title: 'Yes' },
              //   { id: 'no',  title: 'No' }
              // ],
              trigger: { at: new Date((new Date(dateStr)).getFullYear(), (new Date(dateStr)).getMonth(), (new Date(dateStr)).getDate(), hour, min) }
              // trigger: { every: { year:(new Date(dateStr)).getFullYear(), month: (new Date(dateStr)).getMonth(), day: (new Date(dateStr)).getDate(), hour: 15, minute: 32 } }
            });
          } else {
            window.cordova.plugins.notification.local.requestPermission(function (granted) {
              if(granted==true) {
                window.cordova.plugins.notification.local.schedule({
                  title: "Ormalin",
                  text: "Don't forget to eat your pills today!",
                  // actions: [
                  //   { id: 'yes', title: 'Yes' },
                  //   { id: 'no',  title: 'No' }
                  // ],
                  trigger: { at: new Date((new Date(dateStr)).getFullYear(), (new Date(dateStr)).getMonth(), (new Date(dateStr)).getDate(), hour, min) }
                  // trigger: { every: { year:(new Date(dateStr)).getFullYear(), month: (new Date(dateStr)).getMonth(), day: (new Date(dateStr)).getDate(), hour: 15, minute: 32 } }
                });
              }
            });
          }
        });
      }
    }
  }
  function tileClassName({ date, view }) {
    // Add class to tiles in month view only
      var currentDate = new Date();
      // if (view === 'month' && date.getDate() === firstBleeding.getDate() && date.getMonth() === firstBleeding.getMonth() && date.getFullYear() === firstBleeding.getFullYear()) {
      //   return 'isFirstDay';
      // }
      // else if (view === 'month' && date > firstBleeding && date <= ThreeMonthsEndDate && (date.getDay() === firstBleeding.getDay() || date.getDay() === (firstBleeding.getDay()+3)%7)) {
 
      //   return 'isPillDay';
      // }
      // else if (view === 'month' && date > ThreeMonthsEndDate && date <= SixMonthsEndDate && (date.getDay() === firstBleeding.getDay())) {

      //   return 'isPillDay';
      // }
      if(pillDates && pillDates.length!=0 && view==='month'){
        // if(date.toDateString() === pillDates[0]){
        //   return 'isFirstDay'
        // }else {
          for(var dateStr of pillDates){
            if(missedPillDates && missedPillDates.length!=0) {
              if(missedPillDates.includes(date.toDateString())){
                return 'hasMissedPill'
              }
            }
            if(eatenPillDates && eatenPillDates.length!=0) {
              if(eatenPillDates.includes(date.toDateString())){
                return 'hasEatenPill'
              }
            }
            if(date.toDateString() === dateStr){
              return 'isPillDay'
            }
          }
        // }
      }
      console.log("pills", pillDates)
    }

  return (
    // <div style={{backgroundImage: "url("+imgUrl["myCalBg"]+")",height:"120%"}}>
      <div style={{background: "radial-gradient(circle at top, #e78799 12%, #560e5b 75%)",height:"115vh",padding:"1px"}}>
        <div className="calSettingIcon" onClick={onClickView}>{View=="calendar"?(<SettingsIcon/>):(<ClearSharpIcon/>)}</div>
      <div style={{display: View=="settings"? "none" : "block"}}>
      {/* <div style={{overflow:'hidden'}}> */}
      <div className='CalReminderBox'>
        <Slider {...settings} className="calendarCircle">
          <div className="slide1">
            {/* <p>Tap the time to change!</p> */}
            {pillDates.includes(tempToday.toDateString()) ? 
            (<div><div className="circleHeader">Pill day</div><br/><span className="circleText">don't forget to have your pill today</span></div>)
            : pillDates.includes(tempToday1.toDateString()) ?
              (<div><div className="circleHeader">1 day</div><br/><span className="circleText">until next pill day</span></div>)
              : pillDates.includes(tempToday2.toDateString()) ?
                (<div><div className="circleHeader">2 days</div><br/><span className="circleText">until next pill day</span></div>)
                : pillDates.includes(tempToday3.toDateString()) ?
                  (<div><div className="circleHeader">3 days</div><br/><span className="circleText">until next pill day</span></div>)
                  : pillDates.includes(tempToday4.toDateString()) ?
                    (<div><div className="circleHeader">4 days</div><br/><span className="circleText">until next pill day</span></div>)
                    : pillDates.includes(tempToday5.toDateString()) ?
                      (<div><div className="circleHeader">5 days</div><br/><span className="circleText">until next pill day</span></div>)
                      : pillDates.includes(tempToday6.toDateString()) ?
                        (<div><div className="circleHeader">6 days</div><br/><span className="circleText">until next pill day</span></div>)
                        : (<div><div className="circleHeader">Hello!</div><br/><span className="circleText">Tap on a date to set as your first bleeding date</span></div>)
            }
          </div>
          <div className="slide2">
            <div className="circleHeader">
              <TimePicker
                onChange={onChangeTime}
                value={valueT}
              />
              </div>
              <br/>
              <span className="circleText">set your <br/>reminder time above</span>
          </div>
        </Slider>
      </div>
        {/* {value.toDateString()!=pillDates[0] && value<=(new Date(Today)) && pillDates.includes(value.toDateString()) ? 
        (<div className='CalSelectedBox'>
          <h3>{value.toDateString().substr(3)}</h3>
          <p>Did you eat your pill on this day?</p>
          <div style={{overflow:"hidden"}}>
          <div onClick={() => {onClickEatPill(value)}} className='CalButtonLeft'>Yes</div>
          <div onClick={() => {onClickMissPill(value)}} className='CalButtonRight'>No</div>
          </div>
        </div>) : (<div className='CalSelectedBox'>
          <h3>{(((eatenPillDates.length-missedPillDates.length)/eatenPillDates.length)*100).toFixed(2)}%</h3>
          <p>You're {(((eatenPillDates.length-missedPillDates.length)/eatenPillDates.length)*100).toFixed(2)}% on track with your schedule</p>
          </div>
          )
          } */}
        
      {/* </div> */}
      
      {/* <Button onClick={() => setCalView("year")}><p className="CalButton">Year</p></Button> */}
      {/* <Button onClick={() => {setCalView("month"); setDoubleCalView(false)}}><p className="CalButton">Month</p></Button>
      <Button onClick={() => setDoubleCalView(true)}><p className="CalButton">2 Months</p></Button> */}
      {/* <h3 style={{textAlign:"center"}}>My Ormalin Calendar</h3> */}
      <div style={{margin:"20px auto"}}>
        <Calendar
          onChange={onChange}
          value={value}
          view={CalView}
          showDoubleView={DoubleCalView}
          tileClassName={tileClassName}
        />
      </div>
      <div style={{overflow:"hidden"}}>
        {/* {pillDates.includes(Today) ?  (!eatenPillDates.includes(Today)?(<div className='CalTodayBox'><h3>Pill day!</h3><p>Don't forget to have your pill today!</p></div>):(<div className='CalTodayBox'><h3>Pill day!</h3><p>Great! You're on track with your Ormalin schedule</p></div>)) : (<div className='CalTodayBox'><h3>Good job!</h3><p>You're doing great!</p></div>)
        } */}
        {/* {pillDates[0]!=value.toDateString() && */}
        {getLsData("pillDates")=="" &&
          (
            <div className='CalSelectedBox'>
              <h3>{value.toDateString().substr(3)}</h3>
              <p>Set this as first bleeding date?</p>
              <div onClick={() => {setFirstBleeding(value);calculateDays(value);setEatenPillDates([]);/*setMissedPillDates([])*/}} className='CalButtonCenter'>Yes</div>
          
            </div>
          ) 
          // : (
          //   <div className='CalSelectedBox'>
          //     <h3>{value.toDateString().substr(3)}</h3>
          //     <p>This was your first pill day.</p>
          //   </div>
          // )
        }
        {getLsData("pillDates")!="" && value<=(new Date(Today)) && pillDates.includes(value.toDateString()) &&
          (<div className='CalSelectedBox'>
            <h3>{value.toDateString().substr(3)}</h3>
            <p>Did you take your pill on this day?</p>
            <div style={{overflow:"hidden"}}>
            <div onClick={() => {onClickEatPill(value)}} className='CalButtonLeft'>Yes</div>
            <div onClick={() => {onClickMissPill(value);}} className='CalButtonRight'>No</div>
            </div>
          </div>) 
        // : (<div className='CalSelectedBox'>
        //   <h3>{(((eatenPillDates.length-missedPillDates.length)/eatenPillDates.length)*100).toFixed(2)}%</h3>
        //   <p>You're {(((eatenPillDates.length-missedPillDates.length)/eatenPillDates.length)*100).toFixed(2)}% on track with your schedule</p>
        //   </div>
        //   )
          }
        </div>
        {setLsData( "firstBleeding",firstBleeding)}
        {setLsData( "pillDates",pillDates)}
        {setLsData( "eatenPillDates",eatenPillDates)}
        {setLsData( "missedPillDates",missedPillDates)}
        {setLsData( "valueT",valueT)}
        </div>
        <div style={{display: View!="settings"? "none" : "block"}}>
          <div className="boxHeader">Reset Pill Tracker</div>
          <div className='SettingsSelectedBox'>
            <div className="boxFocus">
              <DatePicker
                onChange={onChange}
                value={value}
              />
            </div>
            <div className="boxText">Do you want to reset tracker with this as your first bleeding date?</div>
            <div onClick={() => {setFirstBleeding(value);calculateDays(value);setEatenPillDates([]);/*setMissedPillDates([])*/}} className='CalButtonCenter'>Yes</div>
            {/* <Button onClick={() => {setFirstBleeding(value);calculateDays(value)}}><p className="CalButton">Yes</p></Button> */}
          </div>

          <div className="boxHeader">Reset Reminder Time</div>
          <div className='SettingsSelectedBox'>
            <div className="boxFocus">
              <TimePicker
                onChange={onChangeTime}
                value={valueT}
              />
            </div>
            <div className="boxText">This is the time we will remind you for taking your pills!</div>
          </div>

          <div className="boxHeader">Reset Reminder Type</div>
          <div className='SettingsSelectedBox'>
            <div className="boxFocus">
              <FormControl>
                <Select onChange={(evt)=>{if(evt.target.value==2){getWhatsappReminder()}}}>
                  <MenuItem value={0}>App Notification</MenuItem>
                  <MenuItem value={1}>SMS</MenuItem>
                  <MenuItem value={2}>WhatsApp</MenuItem>
                  <MenuItem value={3}>Telegram</MenuItem>
                  <MenuItem value={4}>Call</MenuItem>
                  <MenuItem value={5}>None</MenuItem>
                </Select>
              </FormControl>
            </div>
            <div className="boxText">You'll be reminded via this mode of notification!</div>
          </div>


        </div>
    </div>
  );
}
export default withRouter(CalendarView)